// Loaded by mocha (--require) before any spec is imported.
// Specs can't set this themselves: ESM imports are hoisted above other
// statements, so src/config.ts would read POSTS before the assignment.
process.env.POSTS = `${__dirname}/fixtures/testfiles`;
