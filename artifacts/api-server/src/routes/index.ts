import { Router, type IRouter } from "express";
import healthRouter from "./health";
import reactorRouter from "./reactor";
import ecoJournalRouter from "./ecoJournal";
import chatRouter from "./chat";
import cultureHealthRouter from "./cultureHealth";
import b2bScalerRouter from "./b2bScaler";
import harvestsRouter from "./harvests";

const router: IRouter = Router();

router.use(healthRouter);
router.use(reactorRouter);
router.use(ecoJournalRouter);
router.use(chatRouter);
router.use(cultureHealthRouter);
router.use(b2bScalerRouter);
router.use(harvestsRouter);

export default router;
