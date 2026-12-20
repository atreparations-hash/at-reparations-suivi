"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase, Appareil, STATUTS } from "@/lib/supabase";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [appareils, setAppareils] = useState<Appareil[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [newType, setNewType] = useState("Téléphone");
  const [newModele, setNewModele] = useState("");
  const [newCommentaire, setNewCommentaire] = useState("");
  const [newTelephone, setNewTelephone] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatut, setEditStatut] = useState("");
  const [editCommentaire, setEditCommentaire] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      if (session) loadAppareils();
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) loadAppareils();
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadAppareils = async () => {
    const { data } = await supabase.from("appareils").select("*").order("updated_at", { ascending: false });
    setAppareils(data || []);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError("Email ou mot de passe incorrect");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const createAppareil = async (e: React.FormEvent) => {
    e.preventDefault();

    const annee = new Date().getFullYear();
    const prefix = `AT-${annee}-`;

    const { data: derniers } = await supabase
      .from("appareils")
      .select("numero_suivi")
      .like("numero_suivi", `${prefix}%`)
      .order("numero_suivi", { ascending: false })
      .limit(1);

    let prochain = 1;
    if (derniers && derniers.length > 0) {
      const partie = derniers[0].numero_suivi.replace(prefix, "");
      const n = parseInt(partie, 10);
      if (!isNaN(n)) prochain = n + 1;
    }

    const numero = `${prefix}${String(prochain).padStart(4, "0")}`;

    const { data, error } = await supabase.from("appareils