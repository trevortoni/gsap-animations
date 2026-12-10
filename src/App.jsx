import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import "./App.css";
import Box from "./Box";

function App() {

  const container = useRef()

  useGSAP(()=>{
     gsap.from(".box", {opacity: 0, stagger: 0.85});
  }, {scope: container}) 


  return (
    <>
      <div className="container" ref={container}>
        <Box boxColor="purple"/>
        <Box boxColor="blue"/>
        <Box boxColor="green"/>
        <Box boxColor="black"/>
      </div>
    </>
  );
}

export default App;
