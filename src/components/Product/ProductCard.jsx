import React, { useContext, useEffect, useState } from "react";
import { productUrl } from "../../Api/endPoints";
import CurrencyFormat from "../CurrencyFormat/CurrencyFormat";
import classes from "./Product.module.css";
// npm install @mui/material @emotion/react @emotion/styled-----install from MUI library & import it for the rating element
import Rating from "@mui/material/Rating";
import { Link } from "react-router-dom";
import { DataContext } from "../DataProvider/DataProvider";
// npm install numeral ------install from Numeral.js for the rating counter
import { Type } from "../../utils/action.type";
// Historical orders retain their original product data, even if an image URL expires.
function ProductImage({ image, title, id }) {
  const [src, setSrc] = useState(image || "");
  const [phase, setPhase] = useState(image ? "original" : "lookup");

  useEffect(() => {
    if (phase !== "lookup") return;
    if (!id) {
      setPhase("unavailable");
      return;
    }
    const controller = new AbortController();
    async function recoverImage() {
      try {
        const response = await fetch(`${productUrl}/products/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Product unavailable");
        const current = await response.json();
        // Do not attach a different product's picture to a historical purchase.
        const normalized = value => String(value ?? "").trim().toLowerCase();
        if (String(current.id) !== String(id) ||
            normalized(current.title) !== normalized(title) ||
            !current.image || current.image === image) {
          setPhase("unavailable");
          return;
        }
        setSrc(current.image);
        setPhase("current");
      } catch (error) {
        if (error.name !== "AbortError") setPhase("unavailable");
      }
    }
    recoverImage();
    return () => controller.abort();
  }, [phase, id, image, title]);

  if (phase === "lookup" || phase === "unavailable") {
    return <span role="img" aria-label={`${title}: image unavailable`}
      style={{display:"grid",placeItems:"center",width:100,minHeight:100,padding:10,
        textAlign:"center",fontSize:12,color:"#68736c",background:"#f0f1e9",borderRadius:10}}>
      {phase === "lookup" ? "Loading image…" : "Image unavailable"}
    </span>;
  }

  return <img src={src} alt={title} onError={() =>
    setPhase(phase === "original" ? "lookup" : "unavailable")
  } />;
}

function ProductCard({ product, flex, renderDesc, renderAdd, fullDetails = false }) {
  const { image, title, id, rating, price, description } = product; //Destructuring the prop "product"

  const [state, dispatch] = useContext(DataContext); // import useContext, DataContext from our component and {Type} from utils

  const addToCart = () => {
    dispatch({
      type: Type.ADD_TO_BASKET,
      item: { image, title, id, rating, price, description },
    });
  }; //***************************Add it in the Add to bag button in the return statement*/

  return (
    <div
      className={`${classes.card_container} ${
        flex ? classes.product_flexed : ""
      }`}
    >
      <Link to={`/products/${id}`}>
        <ProductImage key={JSON.stringify([id, image, title])} image={image} title={title} id={id} />
      </Link>
      <div className={classes.productInfo}>
        <h3 className={fullDetails ? classes.fullTitle : classes.clampedTitle}>
          {fullDetails ? title : <Link to={`/products/${id}`} title={title}>{title}</Link>}
        </h3>
        {renderDesc && (
          <div className={fullDetails ? classes.fullDescription : classes.clampedDescription}>
            {description}
          </div>
        )}
        <div className={classes.rating}>
          {/* rating */}
          <Rating value={rating?.rate} precision={0.1} /> {/*count */}
          <small>{rating?.count}</small>
        </div>
        <div>
          {/* price */}
          <CurrencyFormat amount={price} />
        </div>
        {renderAdd && (
          <button className={classes.button} onClick={addToCart}>
            Add to bag
          </button>
        )}
      </div>
    </div>
  );
}
export default ProductCard;

//Note that this component is going to be used by any component who includes it in its return statement and gives it the same prop named "product" as follows
// return (
//   ...... other code (if any)
//     <ProductCard product={the data with image, title, id, rating & price in it} />
//     ..... other code (if any)
// );
