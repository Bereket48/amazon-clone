import React from "react";
import { Link } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import styles from "./Header.module.css";
import {categoryInfos} from "../Category/categoryFullInfos";
export default function LowerHeader(){
 return <nav className={styles.lower_container} aria-label="Shop departments">
 <Link to="/search" className={styles.allMenu}><FiMenu size={17}/> All</Link>
 {categoryInfos.map(c=><Link key={c.name} to={"/category/"+encodeURIComponent(c.name)}>{c.title}</Link>)}
 <span className={styles.secondary} title="Original demo navigation; these sections are not implemented">Today's deals</span>
 <span className={styles.secondary} title="Not implemented in this demo">Customer service</span>
 <span className={styles.secondary} title="Not implemented in this demo">Registry</span>
 <span className={styles.secondary} title="Not implemented in this demo">Gift cards</span>
 <span className={styles.secondary} title="Not implemented in this demo">Sell</span>
 </nav>;
}
