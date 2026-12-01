import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
      <h2>Էջը չի գտնվել</h2>
      <Link to="/">Վերադառնալ ցանկ</Link>
    </>
  );
}
