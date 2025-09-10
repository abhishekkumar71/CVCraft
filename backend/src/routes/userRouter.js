const router = require("express").Router();
const { signup, login, logout, me } = require("../controllers/userController");
const { verifyUser } = require("../middlewares/Authentication");

router.post("/signup",signup);
router.post("/login",login);
router.get("/logout",logout);
router.get("/me",verifyUser,me);
module.exports=router;