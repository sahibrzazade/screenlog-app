import { Landing } from "@/components/landing/landing";

/**
 * The guest landing page. Served at `/` through the proxy's rewrite (see
 * LANDING_ROUTE in src/lib/supabase/proxy.ts), never visited directly, so its
 * client code stays out of the signed-in home page's bundle.
 */
const WelcomePage = () => <Landing />;

export default WelcomePage;
