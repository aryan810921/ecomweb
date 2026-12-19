export default function Header() {
  return <header className="site-header"><a className="wordmark" href="#home" aria-label="Little Goods home"><span className="brand-mark">l.</span> little goods</a><nav aria-label="Main navigation"><a href="#home">Home</a><a href="#products">Products</a><a className="nav-cta" href="#add-product">Add product <span aria-hidden="true">↗</span></a></nav></header>;
}
