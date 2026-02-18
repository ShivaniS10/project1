import React, { useEffect, useRef, useState } from "react";
import { CardNumberElement, CardCvcElement, CardExpiryElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import "./Payment.css"; // Ensure you create this CSS file

const Payment = () => {
  const orderInfo = JSON.parse(sessionStorage.getItem("orderInfo"));
  const dispatch = useNavigate(); // using navigate as dispatch for simplicity
  const stripe = useStripe();
  const elements = useElements();
  const payBtn = useRef(null);
  const { user, cart, clearCart } = useAuth();
  const navigate = useNavigate();

  const paymentData = {
    amount: Math.round(orderInfo.totalPrice * 100), // Convert to lowest currency unit (paise)
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    payBtn.current.disabled = true;

    try {
      const config = { headers: { "Content-Type": "application/json" } };
      const { data } = await axios.post(`${API_BASE_URL}/api/payment/process`, paymentData, config);
      const client_secret = data.client_secret;

      if (!stripe || !elements) return;

      const result = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: {
            name: user.username,
            email: user.email,
          },
        },
      });

      if (result.error) {
        payBtn.current.disabled = false;
        alert(result.error.message);
      } else {
        if (result.paymentIntent.status === "succeeded") {
          // Create Order Here
          const orderData = {
            products: cart.map(item => ({
              productId: item.productId,
              quantity: item.quantity
            })),
            shippingAddress: orderInfo.address,
            paymentInfo: {
              id: result.paymentIntent.id,
              status: result.paymentIntent.status,
            },
            totalAmount: orderInfo.totalPrice,
          };

          await axios.post(`${API_BASE_URL}/api/orders`, orderData);
          clearCart();
          navigate("/orders");
          alert("Order Placed Successfully!");
        } else {
          alert("Processing payment...");
        }
      }
    } catch (error) {
      payBtn.current.disabled = false;
      alert(error.response?.data?.message || "Payment Error");
    }
  };

  return (
    <div className="paymentContainer">
      <form className="paymentForm" onSubmit={submitHandler}>
        <p>Card Info</p>
        <div><CardNumberElement className="paymentInput" /></div>
        <div><CardExpiryElement className="paymentInput" /></div>
        <div><CardCvcElement className="paymentInput" /></div>
        <input
          type="submit"
          value={`Pay - ₹${orderInfo && orderInfo.totalPrice}`}
          ref={payBtn}
          className="paymentFormBtn"
        />
      </form>
    </div>
  );
};

export default Payment;