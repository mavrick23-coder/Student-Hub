import { Router, type IRouter } from "express";
import healthRouter from "./health";
import anthropicRouter from "./anthropic";
import quizzesRouter from "./quizzes";
import agendaRouter from "./agenda";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/anthropic", anthropicRouter);
router.use("/quizzes", quizzesRouter);
router.use("/agenda", agendaRouter);
router.use("/stats", statsRouter);

export default router;
