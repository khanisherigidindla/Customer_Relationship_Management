import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminRouter from "./admin";
// Temporarily disabled other routes - will update for MongoDB
// import usersRouter from "./users";
// import leadsRouter from "./leads";
// import customersRouter from "./customers";
// import tasksRouter from "./tasks";
// import notificationsRouter from "./notifications";
// import activityRouter from "./activity";
// import dashboardRouter from "./dashboard";
// import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(adminRouter);
// router.use(usersRouter);
// router.use(leadsRouter);
// router.use(customersRouter);
// router.use(tasksRouter);
// router.use(notificationsRouter);
// router.use(activityRouter);
// router.use(dashboardRouter);
// router.use(analyticsRouter);

export default router;
