import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import { User, AppView } from "./types";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import NoticeList from "./components/NoticeList";
import GroupChat from "./components/GroupChat";
import Results from "./components/Results";
import Profile from "./components/Profile";
import Navbar from "./components/Navbar";

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AppView>("dashboard");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single();

          if (profile) {
            setUser({
              id: profile.id,
              rollNumber: profile.roll_number,
              name: profile.name,
              bio: profile.bio,
              profileImage: profile.profile_image,
              gpaHistory: profile.gpa_history || [0, 0, 0],
              socialLinks: profile.social_links || {},
              role: profile.role || "student",
            });
          }
        }
      } catch (err) {
        console.error("Session init failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (profile) {
          setUser({
            id: profile.id,
            rollNumber: profile.roll_number,
            name: profile.name,
            bio: profile.bio,
            profileImage: profile.profile_image,
            gpaHistory: profile.gpa_history || [0, 0, 0],
            socialLinks: profile.social_links || {},
            role: profile.role || "student",
          });
        }
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-600 text-white">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
        <p className="mt-4 font-black text-[10px] uppercase tracking-widest">
          Loading Batch Portal...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={() => {}} />;
  }

  const renderView = () => {
    switch (view) {
      case "dashboard":
        return <Dashboard user={user} onNavigate={setView} />;
      case "notices":
        return <NoticeList />;
      case "chat":
        return <GroupChat currentUser={user} />;
      case "results":
        return <Results user={user} />;
      case "profile":
        return (
          <Profile
            user={user}
            onUpdate={setUser}
            onLogout={() => supabase.auth.signOut()}
          />
        );
      default:
        return <Dashboard user={user} onNavigate={setView} />;
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0 bg-gray-50 flex flex-col animate-in fade-in duration-500">
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 md:pt-24">
        {renderView()}
      </main>
      <Navbar activeView={view} setView={setView} />
    </div>
  );
};

export default App;
