import React, { useEffect, useState, useRef } from "react";
import Header from "./components/Header";
import HomeSection from "./components/HomeSection";
import ServicesSection from "./components/ServicesSection";
import JoinSection from "./components/JoinSection";
import GallerySection from "./components/GallerySection";
import ReviewsSection from "./components/ReviewsSection";
import Footer from "./components/Footer";
import LocalPage, { AdditionalSections } from "./components/LocalPage";
import AdminPage from "./components/AdminPage";
import { loadCms } from "./lib/cms";
import { supabase, isSuperAdminEmail } from "./lib/supabase";

const h = React.createElement;
const AUTH_TARGET_KEY = "smsr_auth_target";
const getAuthTarget = () => new URLSearchParams(window.location.search).get("auth_target") || localStorage.getItem(AUTH_TARGET_KEY);
const routes = ["home", "about", "services", "notifications", "reviews", "gallery", "membership", "register", "registration", "account", "dashboard", "donate", "contact", "terms", "privacy", "refund", "admin"];
const getRoute = () => {
  const hash = window.location.hash || "";
  const search = window.location.search || "";
  const cleanHash = hash.replace(/^#\/?/, "");
  const route = cleanHash.split("?")[0].replace(/\/+$/, "");

  // Handle OAuth callback: redirect to stored target (implicit or PKCE)
  if (cleanHash.startsWith("access_token=") || cleanHash.startsWith("error_description=") || cleanHash.startsWith("error=") || search.includes("code=") || search.includes("error=")) {
    return getAuthTarget() || "membership";
  }
  if (route.startsWith("service/") && route.length > "service/".length) return route;
  if (route === "register" || route === "registration") return "membership";
  return routes.includes(route) ? route : "home";
};

export default function App() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(getRoute);
  const [session, setSession] = useState(null);
  const [cms, setCms] = useState({});
  const homeSections = cms.pageSections?.filter(section => section.page_slug === "home");
  const pageContent = slug => cms.pages?.find(pageItem => pageItem.slug === slug);
  const [activeSection, setActiveSection] = useState(() => "#/" + getRoute());
  const isClickScrolling = useRef(false);
  const clickTimeout = useRef(null);

  const handleSelectSection = (href) => {
    setActiveSection(href);
    if (href.startsWith("#/")) {
      const clean = href.slice(2).split("?")[0].replace(/\/+$/, "") || "home";
      setPage(clean === "register" || clean === "registration" ? "membership" : clean);
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    loadCms().then(setCms);
  }, []);

  useEffect(() => {
    // 1. Detect OAuth errors from Google/Supabase in hash or search
    const hash = window.location.hash;
    const search = window.location.search;
    let authError = "";
    if (hash.includes("error_description=")) {
      const match = hash.match(/error_description=([^&]+)/);
      if (match) authError = decodeURIComponent(match[1].replace(/\+/g, " "));
    } else if (search.includes("error_description=")) {
      const params = new URLSearchParams(search);
      authError = params.get("error_description") || "";
    } else if (hash.includes("error=") || search.includes("error=")) {
      authError = "Google authentication failed. Please verify Supabase Google Provider configuration.";
    }

    if (authError) {
      sessionStorage.setItem("smsr_auth_error", authError);
      const target = getAuthTarget() || "membership";
      localStorage.removeItem(AUTH_TARGET_KEY);
      window.history.replaceState(null, "", window.location.pathname + "#/" + target);
      setPage(target);
      setActiveSection("#/" + target);
      return;
    }

    // 2. Manage Supabase session & handle OAuth redirects
    if (!supabase) return;

    const finishAuthRedirect = target => {
      localStorage.removeItem(AUTH_TARGET_KEY);
      localStorage.removeItem("smsr_selected_portal");
      const nextHash = "#/" + target;
      if (window.location.hash !== nextHash || window.location.search) {
        window.history.replaceState(null, "", window.location.pathname + nextHash);
      }
      setPage(target);
      setActiveSection(nextHash);
      window.scrollTo(0, 0);
    };

    const validateAndRedirect = async (sessionUser, target) => {
      const selectedPortal = localStorage.getItem("smsr_selected_portal");
      localStorage.removeItem("smsr_selected_portal");

      if (selectedPortal && sessionUser) {
        const email = (sessionUser.email || "").toLowerCase();
        const isSuper = isSuperAdminEmail(email);

        if (selectedPortal === "Admin") {
          if (!isSuper) {
            const { data: prof } = await supabase.from("profiles").select("role, category").eq("id", sessionUser.id).maybeSingle();
            if (prof?.role !== "admin") {
              await supabase.auth.signOut();
              sessionStorage.setItem("smsr_auth_error", `Access restricted: This account is registered as ${prof?.category || "user"} and does not have administrator privileges.`);
              localStorage.removeItem(AUTH_TARGET_KEY);
              window.history.replaceState(null, "", window.location.pathname + "#/membership?role=Admin");
              setPage("membership");
              setActiveSection("#/membership");
              return;
            }
          }
        } else {
          const [{ data: prof }, { data: app }] = await Promise.all([
            supabase.from("profiles").select("category, role").eq("id", sessionUser.id).maybeSingle(),
            supabase.from("membership_applications").select("category").eq("user_id", sessionUser.id).order("created_at", { ascending: false }).limit(1).maybeSingle()
          ]);

          let regCat = prof?.category || app?.category;
          if (!regCat && email) {
            const { data: eApp } = await supabase.from("membership_applications").select("category").ilike("email", email).order("created_at", { ascending: false }).limit(1).maybeSingle();
            if (eApp?.category) regCat = eApp.category;
          }
          if (!regCat && sessionUser.user_metadata?.category) {
            regCat = sessionUser.user_metadata.category;
          }

          if (regCat) {
            const norm = s => String(s || "").trim().toLowerCase();
            if (norm(regCat) !== norm(selectedPortal)) {
              await supabase.auth.signOut();
              sessionStorage.setItem("smsr_auth_error", `Access restricted: This account is registered as "${regCat}". You can only log in through the "${regCat}" portal.`);
              localStorage.removeItem(AUTH_TARGET_KEY);
              window.history.replaceState(null, "", window.location.pathname + `#/membership?role=${regCat}`);
              setPage("membership");
              setActiveSection("#/membership");
              return;
            }
          } else if (!isSuper && prof?.role !== "admin") {
            await supabase.auth.signOut();
            sessionStorage.setItem("smsr_auth_error", `No membership registration found for this email. Please complete the registration form to join as a ${selectedPortal}.`);
            localStorage.removeItem(AUTH_TARGET_KEY);
            window.history.replaceState(null, "", window.location.pathname + `#/membership?role=${selectedPortal}&mode=register`);
            setPage("membership");
            setActiveSection("#/membership");
            return;
          }
        }
      }

      if (selectedPortal === "Admin") {
        target = "admin";
      }
      finishAuthRedirect(target);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!data?.session) return;
      setSession(data.session);
      const email = data.session.user?.email?.toLowerCase();
      const defaultTarget = isSuperAdminEmail(email) ? "admin" : "dashboard";
      const isOAuth = window.location.hash.includes("access_token=") || window.location.search.includes("code=") || new URLSearchParams(window.location.search).has("auth_target");
      const currentRoute = getRoute();
      const isAtLoginPage = currentRoute === "membership" || window.location.hash.startsWith("#/membership");

      if (isOAuth || (isAtLoginPage && localStorage.getItem("smsr_selected_portal"))) {
        validateAndRedirect(data.session.user, getAuthTarget() || defaultTarget);
      } else {
        localStorage.removeItem(AUTH_TARGET_KEY);
        localStorage.removeItem("smsr_selected_portal");
        if (new URLSearchParams(window.location.search).has("auth_target")) {
          const url = new URL(window.location.href);
          url.searchParams.delete("auth_target");
          window.history.replaceState(null, "", url.pathname + (url.search ? url.search : "") + url.hash);
        }
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === "SIGNED_IN" && newSession) {
        const isOAuth = window.location.hash.includes("access_token=") || window.location.search.includes("code=") || new URLSearchParams(window.location.search).has("auth_target");
        const currentRoute = getRoute();
        const isAtLoginPage = currentRoute === "membership" || window.location.hash.startsWith("#/membership");

        // Only redirect if explicitly completing OAuth or actively logging in from the login page
        if (isOAuth || (isAtLoginPage && (getAuthTarget() || localStorage.getItem("smsr_selected_portal")))) {
          const email = newSession.user?.email?.toLowerCase();
          const defaultTarget = isSuperAdminEmail(email) ? "admin" : "dashboard";
          validateAndRedirect(newSession.user, getAuthTarget() || defaultTarget);
        } else {
          // User is navigating or viewing another page: never redirect them away
          localStorage.removeItem(AUTH_TARGET_KEY);
          localStorage.removeItem("smsr_selected_portal");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // For admin, route #/dashboard directly to #/admin so the control center is always accessible
    if (page === "dashboard" && session?.user) {
      const email = session.user.email?.toLowerCase();
      if (isSuperAdminEmail(email)) {
        setPage("admin");
        setActiveSection("#/admin");
        window.history.replaceState(null, "", window.location.pathname + "#/admin");
        return;
      }
      if (supabase) {
        supabase.from("profiles").select("role").eq("id", session.user.id).maybeSingle().then(({ data }) => {
          if (data?.role === "admin") {
            setPage("admin");
            setActiveSection("#/admin");
            window.history.replaceState(null, "", window.location.pathname + "#/admin");
          }
        });
      }
    }
  }, [page, session]);

  useEffect(() => {
    const onHash = () => {
      const nextPage = getRoute();
      setPage(nextPage);
      setActiveSection("#/" + nextPage);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main > section, footer"));
    if (!("IntersectionObserver" in window)) {
      sections.forEach(section => section.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }), { threshold: .15, rootMargin: "0px 0px -8%" });
      sections.forEach(section => {
        section.classList.add("scroll-reveal");
        observer.observe(section);
      });
    }

    const sectionIds = ["home", "services", "join", "gallery", "reviews", "contact"];
    const updateActive = () => {
      if (getRoute() !== "home") return;
      if (isClickScrolling.current) return;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70) {
        setActiveSection("#/contact");
        return;
      }
      const scrollPos = window.scrollY + 130;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el && scrollPos >= el.offsetTop - 60) {
          setActiveSection("#/" + id);
          return;
        }
      }
      setActiveSection("#/home");
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActive();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateActive();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [page]);

  return h(React.Fragment, null,
    h(Header, {
      open,
      setOpen,
      activeSection,
      onSelectSection: handleSelectSection,
      session
    }),
    page === "admin" ? h("main", null, h(AdminPage)) : page === "home" ? h("main", null,
      h(HomeSection, { content: pageContent("home"), sections: homeSections, session }),
      h(ServicesSection, { items: cms.services, section: homeSections?.find(section => section.section_key === "services-intro") }),
      h(JoinSection, { sections: homeSections || undefined, session }),
      h(GallerySection, { items: cms.gallery, section: homeSections?.find(section => section.section_key === "gallery-intro") }),
      h(ReviewsSection, { items: cms.reviews, section: homeSections?.find(section => section.section_key === "reviews-intro") }),
      h(AdditionalSections, { sections: homeSections, excluded: ["hero-primary", "hero-secondary", "services-intro", "join-intro", "join-student", "join-faculty", "gallery-intro", "reviews-intro"] })
    ) : h("main", null, h(LocalPage, { page, cms, session })),
    h(Footer, { settings: cms.settings, session })
  );
}