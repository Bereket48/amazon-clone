import React, { useContext, useState } from "react";
import classes from "./Payment.module.css";
// import Layout from "../../components/Layout/Layout";
import Layout from "../../components/LayOut/LayOut";
import { DataContext } from "../../components/DataProvider/DataProvider";
import ProductCard from "../../components/Product/ProductCard";
import { useStripe, CardElement, useElements } from "@stripe/react-stripe-js";
import CurrencyFormat from "../../components/CurrencyFormat/CurrencyFormat";
import { axiosInstance } from "../../Api/axios";
import { ClipLoader } from "react-spinners";
import { db } from "../../utils/firebase";
import { useNavigate } from "react-router-dom";
import { Type } from "../../utils/action.type";
function Payment() {
  const [{ user, basket }, dispatch] = useContext(DataContext);

  const totalItem = basket?.reduce((amount, item) => {
    return item.amount + amount;
  }, 0);

  const total = basket.reduce((amount, item) => {
    return item.price * item.amount + amount;
  }, 0);

  const [cardError, setCardError] = useState(null);
  const [processing, setProcessing] = useState(false); //Introduced to help add a spinner
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const checkoutEnabled =
    import.meta.env.VITE_ENABLE_DEMO_CHECKOUT === "true" &&
    Boolean(import.meta.env.VITE_PAYMENT_API_URL);

  const handleChange = (e) => {
    // console.log(e);
    e?.error?.message ? setCardError(e.error.message) : setCardError("");
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (
      !checkoutEnabled ||
      !stripe ||
      !elements ||
      !db ||
      !user?.uid ||
      processing
    )
      return; //To prevent form's default behavior of refreshing page on submit, thus we won't lose our state data.
    try {
      setProcessing(true);
      // Step 1. We reach out to the backend || firebase functions to get the client secret (we use axios to fetch the data)
      const idToken = await user.getIdToken();

      const response = await axiosInstance({
        method: "POST",
        url: `/payment/create?total=${Math.round(total * 100)}`,
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      // console.log(response.data);
      const clientSecret = response.data?.clientSecret;
      // Step 2. Client side (react side) confirmation using stripe

      // const confirmation = await stripe.confirmCardPayment(clientSecret, {
      //   payment_method: {
      //     card: elements.getElement(CardElement),
      //   },
      // });
      const { paymentIntent, error: confirmationError } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
          },
        }); //Destructuring the "confirmation" object and accessing it's property "paymentIntent"

      if (
        confirmationError ||
        !paymentIntent ||
        paymentIntent.status !== "succeeded" ||
        paymentIntent.livemode
      ) {
        setCardError(
          confirmationError?.message || "The test payment was not completed.",
        );
        setProcessing(false);
        return;
      }

      // Step 3. Orders are saved in  (firebase's db) and are thus cleared from the cart/basket
      //We start by importing "{ db } from "../../utils/firebase", which we have exported previously
      await db
        .collection("users")
        .doc(user.uid)
        .collection("orders")
        .doc(paymentIntent.id)
        .set({
          basket: basket,
          amount: paymentIntent.amount,
          created: paymentIntent.created,
        });
      //Now the basket needs to be emptied
      dispatch({ type: Type.EMPTY_BASKET });

      setProcessing(false);
      navigate("/orders", { state: { msg: "You have placed a new Order" } });
    } catch (error) {
      console.error("Payment error:", error);
      setCardError("Something went wrong with your payment.");
      setProcessing(false);
    }
  };

  return (
    <Layout>
      {/* header */}
      <div className={classes.payment_header}>
        Demo checkout ({totalItem} items)
      </div>
      {/* payment method */}
      <section className={classes.payment}>
        {/* address */}
        <div className={classes.flex}>
          <h3>Delivery Address</h3>
          <div>
            <div>{user?.email}</div>
            <div>123 React Lane</div>
            <div>chicago, IL</div>
          </div>
        </div>
        <hr />
        {/* product */}
        <div className={classes.flex}>
          <h3>Review items and delivery</h3>
          <div>
            {basket?.map((item, i) => (
              <ProductCard key={i} product={item} flex={true} />
            ))}
          </div>
        </div>
        <hr />
        {/* card form */}
        <div className={classes.flex}>
          <h3>Payment methods</h3>
          <div className={classes.payment_card_container}>
            <div className={classes.payment_details}>
              <form onSubmit={handlePayment}>
                {cardError && (
                  <small style={{ color: "red" }}>{cardError}</small>
                )}
                <div
                  style={{
                    background: "#eef4ef",
                    borderRadius: "10px",
                    padding: "16px",
                    marginBottom: "16px",
                    color: "#205544",
                    lineHeight: "1.7",
                  }}
                >
                  <strong>Stripe Sandbox — Test Payment</strong>
                  <div style={{ display: "grid", gap: "4px" }}>
                    <small>No real money is transferred.</small>
                    <small>Card number: 4242 4242 4242 4242</small>
                    <small>Expiry: Any future date</small>
                    <small>CVC: 123</small>
                    <small>ZIP code (if requested): 12345</small>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText("4242424242424242");
                        alert("Test card number copied.");
                      } catch {
                        alert("Please copy the test card number manually.");
                      }
                    }}
                  >
                    Copy test card number
                  </button>

                  <p>
                    <strong>Do not enter real card details.</strong>
                  </p>
                </div>
                <CardElement
                  onChange={handleChange}
                  options={{ disabled: !checkoutEnabled }}
                />
                {!checkoutEnabled && (
                  <p role="status" style={{ marginTop: 12 }}>
                    Test checkout submission is unavailable until the sandbox
                    backend is configured.
                  </p>
                )}
                {/* price */}
                <div className={classes.payment_price}>
                  <div>
                    <span style={{ display: "flex", gap: "10px" }}>
                      <p>Total Order |</p> <CurrencyFormat amount={total} />
                    </span>
                  </div>
                  {/* <button type="submit">Pay Now</button> 
                  These hooks (useStripe, useElements) may return null before Stripe is
                  fully loaded. So you should disable the button until they're
                  ready. */}
                  <button
                    type="submit"
                    disabled={
                      !checkoutEnabled ||
                      !stripe ||
                      !elements ||
                      processing ||
                      total <= 0
                    }
                  >
                    {processing ? (
                      <div className={classes.loading}>
                        <ClipLoader color="gray" size={12} />
                        <p>Please Wait...</p>
                      </div>
                    ) : (
                      "Submit test payment"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export default Payment;
