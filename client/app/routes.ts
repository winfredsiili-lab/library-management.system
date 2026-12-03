import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("books/:id", "routes/book-detail.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("space-booking", "routes/space-booking.tsx"),
] satisfies RouteConfig;
