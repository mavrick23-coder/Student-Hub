import { Router, type IRouter } from "express";
import healthRouter from "./health";
import anthropicRouter from "./anthropic";
import quizzesRouter from "./quizzes";
import agendaRouter from "./agenda";
import statsRouter from "./stats";
import correctionsRouter from "./corrections";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/anthropic", anthropicRouter);
router.use("/quizzes", quizzesRouter);
router.use("/agenda", agendaRouter);
router.use("/stats", statsRouter);
router.use("/corrections", correctionsRouter);

export default router;
