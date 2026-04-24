import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import anthropicRouter from "./anthropic";
import quizzesRouter from "./quizzes";
import agendaRouter from "./agenda";
import statsRouter from "./stats";
import correctionsRouter from "./corrections";
import { attachUser, requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.use(attachUser);
router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/anthropic", requireAuth, anthropicRouter);
router.use("/quizzes", requireAuth, quizzesRouter);
router.use("/agenda", requireAuth, agendaRouter);
router.use("/stats", requireAuth, statsRouter);
router.use("/corrections", requireAuth, correctionsRouter);

export default router;
