import React, { useContext, useState, useEffect } from "react";
import styles from "./Header.module.css";
import { FiSearch, FiShoppingBag, FiUser, FiMapPin, FiGlobe } from "react-icons/fi";
import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { DataContext } from "../DataProvider/DataProvider";
import { auth } from "../../utils/firebase";
import { Type } from "../../utils/action.type";
import { categoryInfos } from "../Category/categoryFullInfos";
import LowerHeader from "./LowerHeader";

export default function Header(){
 const [{basket,user},dispatch]=useContext(DataContext);
 const location=useLocation();
 const {BereketEndPoint}=useParams();
 const routeQuery=new URLSearchParams(location.search).get("q")||"";
 const [query,setQuery]=useState(routeQuery);
 const [category,setCategory]=useState(BereketEndPoint||"");
 useEffect(()=>{setQuery(routeQuery);setCategory(BereketEndPoint||"");},[location.key,routeQuery,BereketEndPoint]);
 const navigate=useNavigate();
 const count=basket.reduce((n,item)=>n+(item.amount||1),0);
 const signOut=()=>{dispatch({type:Type.EMPTY_BASKET});localStorage.removeItem("basket");auth?.signOut();};
 return <header className={styles.fixed}>
  <div className={styles.header_container}>
   <Link to="/" className={styles.brand} aria-label="Gulit home"><span className={styles.mark}>g.</span><span>gulit<span className={styles.dot}>.</span></span></Link>
   <div className={styles.delivery}><FiMapPin size={19}/><div><small>Deliver to</small><strong>Ethiopia</strong></div></div>
   <form className={styles.search} onSubmit={e=>{e.preventDefault();navigate((category?"/category/"+encodeURIComponent(category):"/search")+"?q="+encodeURIComponent(query.trim()));}}>
    <select aria-label="Search category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All</option>{categoryInfos.map(c=><option key={c.name} value={c.name}>{c.title}</option>)}</select>
    <FiSearch aria-hidden="true"/><input aria-label="Search products" placeholder="Find something good..." value={query} onChange={e=>setQuery(e.target.value)}/><button type="submit">Search</button>
   </form>
   <div className={styles.order_container}>
    <label className={styles.language}><FiGlobe size={17}/><select aria-label="Language"><option value="en">EN</option></select></label>
    {user?.uid?<button className={styles.authSection} type="button" onClick={signOut}><FiUser/><span><small>Hello, {user.email?.split("@")[0]}</small>Sign out</span></button>:<Link to="/auth" className={styles.authSection}><FiUser/><span><small>Hello, sign in</small>Account</span></Link>}
    <Link to="/orders">Orders</Link>
    <Link to="/cart" className={styles.cart} aria-label={`Shopping bag, ${count} items`}><FiShoppingBag size={23}/><span>{count}</span></Link>
   </div>
  </div>
  <LowerHeader/>
 </header>;
}
