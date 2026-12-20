import React from "react";
import {categoryInfos} from "./categoryFullInfos";
import CategoryCard from "./CategoryCard";
import styles from "./Category.module.css";
export default function Category(){
 return <section className={styles.section}><h2>Shop by category</h2><div className={styles.category_container}>{categoryInfos.map(c=><CategoryCard key={c.name} data={c}/>)}</div></section>;
}
