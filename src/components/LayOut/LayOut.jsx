import React from "react";
import Header from "../Header/Header";
import styles from "./Layout.module.css";
function Layout({ children }) {
  return (
    <div className={styles.layout}>
      <Header />
      <div className={styles.content}>{children}</div>
      <footer className={styles.footer}>Designed and developed by Bereket Abate.</footer>
    </div>
  );
}
export default Layout;
