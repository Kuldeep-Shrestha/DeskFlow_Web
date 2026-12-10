import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./componenets/layout/Layout";
import {Routes,Route} from "react-router-dom";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
      </Route>
    </Routes>
  );
}
