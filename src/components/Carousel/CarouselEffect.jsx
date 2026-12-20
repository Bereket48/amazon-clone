import React,{useState} from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import styles from "./Carousel.module.css";
import { Link } from "react-router-dom";
import { FiPause, FiPlay } from "react-icons/fi";
import hero from "../../assets/gulit-hero.png";
import electronics from "../../assets/gulit-electronics.png";
import fashion from "../../assets/gulit-fashion.png";
import jewellery from "../../assets/gulit-jewellery.png";
const slides=[
 {image:hero,alt:"Everyday home and lifestyle goods arranged in a warm studio",kicker:"Everyday essentials",headline:<>Good things.<br/>Closer to home.</>,description:"Discover thoughtful finds for your home, wardrobe and everyday life.",button:"Explore the shop",href:"#products"},
 {image:electronics,alt:"Headphones and a laptop in a sunlit workspace",kicker:"Electronics",headline:<>Make room<br/>for better tech.</>,description:"Discover practical electronics for work and everyday life.",button:"Explore electronics",to:"/category/electronics"},
 {image:fashion,alt:"Casual clothing and a canvas backpack styled on a natural surface",kicker:"Fashion",headline:<>Everyday style.<br/>Effortlessly yours.</>,description:"Discover clothing and accessories for your everyday wardrobe.",button:"Explore fashion",to:"/search?q=clothing"},
 {image:jewellery,alt:"Gold and rose-gold jewellery arranged on a natural stone surface",kicker:"Jewellery",headline:<>Little details.<br/>Lasting impressions.</>,description:"Find thoughtful finishing touches for yourself or someone special.",button:"Explore jewellery",to:"/category/jewelery"}
];
export default function CarouselEffect(){
 const [playing,setPlaying]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 return <section className={styles.wrapper} aria-label="Featured collections">
 <Carousel autoPlay={playing} interval={6500} infiniteLoop stopOnHover showThumbs={false} showStatus={false} showIndicators useKeyboardArrows swipeable>
 {slides.map((slide,index)=><div className={`${styles.hero} ${index>=2?styles.extendedTitle:""}`} key={slide.kicker}>
  <div className={styles.content}>
   <p className={styles.kicker}>{slide.kicker}</p>
   <h1>{slide.headline}</h1>
   <p>{slide.description}</p>
   {slide.to?<Link to={slide.to}>{slide.button} <span aria-hidden="true">↗</span></Link>:<a href={slide.href}>{slide.button} <span aria-hidden="true">↗</span></a>}
  </div>
  <img src={slide.image} alt={slide.alt}/>
 </div>)}
 </Carousel>
 <button type="button" className={styles.pause} onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause slideshow":"Play slideshow"}>{playing?<FiPause/>:<FiPlay/>}</button>
 </section>;
}
