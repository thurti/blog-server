import express from "express";
import config from "../config";
import * as SSRController from "../controller/SSRController";
import { validParam } from "../lib/validParam";

const ssrRoutes = express.Router();

ssrRoutes.param("slug", validParam(/^[\w-]{1,100}$/));
ssrRoutes.param("tag", validParam(/^[\w-]{1,100}$/));

ssrRoutes.get("/", (req, res) =>
  SSRController.getList(req, res, { view: "Home", tag: "home" })
);

ssrRoutes.get("/about", (req, res) =>
  SSRController.getStaticView(req, res, { view: "About" })
);

ssrRoutes.get("/articles", (req, res) =>
  SSRController.getList(req, res, {
    view: "PostList",
    tag: "article",
    title: "Articles",
  })
);

ssrRoutes.get("/articles/:slug", (req, res) =>
  SSRController.getSingle(req, res, { view: "PostSingle" })
);

ssrRoutes.get("/portfolio", (req, res) =>
  SSRController.getList(req, res, {
    view: "PortfolioList",
    tag: "portfolio",
    title: "Portfolio",
  })
);

ssrRoutes.get("/portfolio/:slug", (req, res) =>
  SSRController.getSingle(req, res, { view: "PortfolioSingle" })
);

ssrRoutes.get("/tag/:tag", SSRController.getPostsByTag);
// Source maps ship alongside the bundle; don't expose frontend sources.
ssrRoutes.use("/static", (req, res, next) =>
  /\.map$/i.test(req.path) ? res.sendStatus(404) : next()
);
ssrRoutes.use("/static", express.static(config.STATIC, { index: false }));

ssrRoutes.get("/{*splat}", SSRController.notFound);

export default ssrRoutes;