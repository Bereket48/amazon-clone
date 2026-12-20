import React,{useState,useEffect} from "react";
import styles from "./Results.module.css";
import Layout from "../../components/LayOut/LayOut";
import {useParams,useSearchParams} from "react-router-dom";
import axios from "axios";
import {productUrl} from "../../Api/endPoints";
import ProductCard from "../../components/Product/ProductCard";
import Loader from "../../components/Loader/MyLoader";
import {searchProducts} from "../../utils/searchProducts";
import {categoryInfos} from "../../components/Category/categoryFullInfos";
export default function Results(){
 const {BereketEndPoint}=useParams(),[params]=useSearchParams(),query=params.get("q")||"";
 const [results,setResults]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{let active=true;setLoading(true);setError("");
 axios.get(BereketEndPoint?productUrl+"/products/category/"+encodeURIComponent(BereketEndPoint):productUrl+"/products")
 .then(res=>{if(active)setResults(searchProducts(res.data,query));})
 .catch(()=>{if(active)setError("Products are temporarily unavailable.");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[BereketEndPoint,query]);
 const categoryTitle=categoryInfos.find(c=>c.name===BereketEndPoint)?.title||BereketEndPoint;
 return <Layout><section style={{maxWidth:1308,margin:"35px auto",padding:"0 25px"}}><h1 style={{fontSize:32,marginBottom:18}}>{query?`Search results for “${query}”${categoryTitle?` in ${categoryTitle}`:""}`:categoryTitle||"All products"}</h1>{loading?<Loader/>:error?<p role="alert">{error}</p>:results.length===0?<p>No matching products.</p>:<div className={styles.products_container}>{results.map(p=><ProductCard key={p.id} product={p} renderAdd/>)}</div>}</section></Layout>;
}
