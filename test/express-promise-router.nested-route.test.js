"use strict";

var assert = require("chai").assert;
var express = require("express");
var list = require("express-list-endpoints");

var PromiseRouter = require("../lib/express-promise-router.js");

describe("nested routes", () => {
  it("should provide handle contexts when nested routes are created", () => {
    const router = PromiseRouter();
    const subRouter = PromiseRouter();

    subRouter.get("/users", (req, res) => res.send("ok"));
    router.use("/api", subRouter);

    assert.exists(router.stack[0].handle.stack);
  });

  it("should list routes with express-list-endpoints", () => {
    const router = PromiseRouter();
    const subRouter = PromiseRouter();

    subRouter.get("/users", (req, res) => res.send("ok"));
    router.use("/api", subRouter);

    // Express 5 router layers no longer expose the mount path regexp that
    // express-list-endpoints reads, so the mount prefix of nested routers is
    // not part of the listed path. Compare against a plain express.Router to
    // make sure the promise router exposes the same routing context.
    const expressRouter = express.Router();
    const expressSubRouter = express.Router();

    expressSubRouter.get("/users", (req, res) => res.send("ok"));
    expressRouter.use("/api", expressSubRouter);

    const endpoints = list(router);

    assert.deepEqual(endpoints, list(expressRouter));
    assert.lengthOf(endpoints, 1);
    assert.match(endpoints[0].path, /\/users$/);
    assert.deepEqual(endpoints[0].methods, ["GET"]);
    assert.deepEqual(endpoints[0].middlewares, ["anonymous"]);
  });
});
