import React, { useEffect, useRef } from "react";
import {
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import axios from "axios";
import "./payment.css"; // Assume you have some basic styling

const Payment = () => {
  const stripe = useStripe();
  const elements = useElements();
  const payBtn = useRef(null);

  const paymentData = {
    amount: 50000, // Example amount: 500.00 (in lowest currency unit)
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    payBtn.current.disabled = true;

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };

      // Call your backend to get the client_secret
      const { data } = await axios.post(
        "/api/v1/payment/process",
        paymentData,
        config
      );

      const client_secret = data.client_secret;

      if (!stripe || !elements) return;

      const result = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: {
            name: "User Name", // Replace with logged-in user's name
            email: "user@example.com",
          },
        },
      });

      if (result.error) {
        payBtn.current.disabled = false;
        alert(result.error.message);
      } else {
        if (result.paymentIntent.status === "succeeded") {
          alert("Payment Succeeded!");
          // Redirect to success page or clear cart here
        } else {
          alert("Processing...");
        }
      }
    } catch (error) {
      payBtn.current.disabled = false;
      alert(error.response.data.message);
    }
  };

  return (
    <div className="paymentContainer">
      <form className="paymentForm" onSubmit={(e) => submitHandler(e)}>
        <p>Card Info</p>
        <div>
          <CardNumberElement className="paymentInput" />
        </div>
        <div>
          <CardExpiryElement className="paymentInput" />
        </div>
        <div>
          <CardCvcElement className="paymentInput" />
        </div>

        <input
          type="submit"
          value={`Pay - ₹${paymentData.amount / 100}`}
          ref={payBtn}
          className="paymentFormBtn"
        />
      </form>
    </div>
  );
};

export default Payment;