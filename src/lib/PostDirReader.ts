import fs, { FSWatcher } from "fs";
import chokidar from "chokidar";
import { readFileAsync, readdirAsync } from "../lib/fsAsync";
import fm from "front-matter";

/**
 * Reads markdown files from directory and
 * parses meta data with front matter.
 */
export default class PostDirReader {
  /**
   * Path to directory with markdown files.
   */
  private dir: string;

  /**
   * Parsed array of post objects.
   */
  private posts: Array<any>;

  /**
   * Watches for changes in directory.
   */
  private watcher: FSWatcher;

  /**
   * Pending debounce timer for directory updates.
   */
  private update_timer: NodeJS.Timeout | null;

  /**
   * Milliseconds to collapse a burst of file events into one reparse.
   */
  private static readonly UPDATE_DEBOUNCE_MS = 200;

  /**
   * Reads markdown files form dir and parses front-matter.
   * @param dir Directory with markdown files.
   */
  constructor(dir: string) {
    this.dir = dir;
    this.posts = [];
    this.update_timer = null;

    this.onDirUpdate = this.onDirUpdate.bind(this);
    this.watcher = chokidar
      .watch(this.dir.toString(), {
        // Only the markdown files sit at the top level. Without this chokidar
        // walks sibling dirs (eg. media/) and fires one event per file.
        depth: 0,
        // The initial scan is redundant: getPosts() parses lazily on first call.
        ignoreInitial: true,
        ignored: (path: string, stats?: fs.Stats) =>
          !!stats?.isFile() && !path.endsWith(".md"),
      })
      .on("add", this.onDirUpdate)
      .on("change", this.onDirUpdate)
      .on("unlink", this.onDirUpdate);
  }

  destroy() {
    if (this.update_timer) {
      clearTimeout(this.update_timer);
      this.update_timer = null;
    }
    this.watcher.close();
  }

  /**
   * Update posts when file in directory changes.
   * @param eventType
   * @param filename
   */
  onDirUpdate(eventType: string = "", filename: string = ""): void {
    if (this.update_timer) clearTimeout(this.update_timer);
    this.update_timer = setTimeout(() => {
      this.update_timer = null;
      this.updatePosts();
    }, PostDirReader.UPDATE_DEBOUNCE_MS);
  }

  /**
   * Reads markdown files from directory and parses front-matter.
   * @returns Promise<Array> Array of post objects.
   */
  async updatePosts(): Promise<Array<any>> {
    const files = await this.readDir();
    const posts = files
      .filter((file) => file.isFile() && file.name.endsWith(".md"))
      .map(async (file) => await this.parseFile(file.name));

    return (this.posts = posts);
  }

  /**
   * Reads files from directory.
   * @returns Promise Array with files from directory.
   */
  async readDir(): Promise<Array<fs.Dirent>> {
    return await readdirAsync(this.dir.toString(), { withFileTypes: true });
  }

  /**
   * Parses markdown file and resolves to object with meta and content.
   * @param file Path to markdown fiel.
   * @returns Promise<any> Post object.
   */
  async parseFile(file: string): Promise<any> {
    const file_path = `${this.dir}/${file}`;
    let file_obj: any;

    try {
      const file_content = await readFileAsync(file_path, { encoding: "utf8" });
      file_obj = fm(file_content);
    } catch (error: any) {
      console.log(`Error reading file ${file_path}`, error);
    }

    const attributes = <Object>file_obj?.attributes ?? {};

    return {
      ...attributes,
      content: file_obj?.body ?? "",
    };
  }

  /**
   * Returns array of post objects.
   * @returns Promise<Array> Array of page objects. {...attributes, content: 'html content'}
   */
  async getPosts(): Promise<Array<any>> {
    const posts =
      this.posts.length === 0 ? await this.updatePosts() : this.posts;
    return Promise.all(posts);
  }
}
