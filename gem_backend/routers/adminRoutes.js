import express from "express";
import { getAllUsers } from "../controllers/authController.js";
import { login } from "../controllers/adminController.js";

const AdminRouter = express.Router();

 
AdminRouter.post("/login", login);
AdminRouter.get("/get_all", getAllUsers);


export default AdminRouter;
