const express = require("express");
const { body } = require("express-validator");
const {
  createReturn,
  getReturns,
  getMyReturns,
  resolveReturn,
  getReturnByOrder,
  restockReturn,
} = require("../controllers/returnController");
const { protect, admin } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [
    body("orderId").notEmpty().withMessage("Order ID is required."),
    body("reason")
      .trim()
      .notEmpty()
      .withMessage("Please provide a reason for the return."),
  ],
  validate,
  createReturn,
);

router.get("/my-returns", protect, getMyReturns);
router.get("/order/:orderId", protect, getReturnByOrder);
router.get("/", protect, admin, getReturns);
router.put("/:id", protect, admin, resolveReturn);
router.put("/:id/restock", protect, admin, restockReturn);

module.exports = router;
