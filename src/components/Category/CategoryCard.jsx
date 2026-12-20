import React from "react";
import styles from "./Category.module.css";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
export default function CategoryCard({data}){
 return <Link className={styles.category} to={"/category/"+encodeURIComponent(data.name)}>
 <div className={styles.categoryImage}><img src={data.image} alt="" loading="lazy"/></div>
 <div className={styles.categoryLabel}><span>{data.title}</span><FiArrowUpRight className={styles.arrow} aria-hidden="true"/></div>
 </Link>;
}
