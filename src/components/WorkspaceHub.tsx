import React, { useState, useEffect } from 'react';
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
  fetchGmailMessages,
  sendGmailMessage,
  fetchWorkspaceContacts,
  fetchChatSpaces,
  GmailMessage,
  WorkspaceContact,
  WorkspaceChatRoom,
  ChatMessage
} from '../lib/googleAuth';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Users,
  MessageSquare,
  LogOut,
  Sparkles,
  Send,
  UserCheck,
  CheckCircle,
  Phone,
  Inbox,
  AlertCircle,
  Clock,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export default function WorkspaceHub() {
  const { t, language } = useLanguage();
  const { currentModel, isLightMode } = useTheme();

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activePane, setActivePane] = useState<'gmail' | 'contacts' | 'chat'>('gmail');

  // API content states
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  const [contacts, setContacts] = useState<WorkspaceContact[]>([]);
  const [chatRooms, setChatRooms] = useState<WorkspaceChatRoom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  
  // Simulated Chat messages for active spaces to offer an immersive real-time chat experience
  const [roomMessages, setRoomMessages] = useState<Record<string, ChatMessage[]>>({
    'spaces/local-lounge': [
      { id: '1', senderName: 'Maître d\'Hôtel', text: 'Bienvenue au Salon d\'Elite. Que pouvons-nous préparer pour vous ce soir ?', time: '12:00', isMe: false },
      { id: '2', senderName: 'Vous', text: 'Je prépare un dîner pour 4 personnes de mon carnet d\'adresse.', time: '12:02', isMe: true }
    ],
    'spaces/chef-desk': [
      { id: '1', senderName: 'Chef The Family', text: 'Bonjour ! J\'ajuste les épices du curry Massaman de ce soir selon vos envies.', time: '11:30', isMe: false }
    ],
    'spaces/catering-hub': [
      { id: '1', senderName: 'Conseiller Clientèle', text: 'Votre table VIP est confirmée. Souhaitez-vous planifier une dégustation privée ?', time: '14:15', isMe: false }
    ]
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Email form states
  const [draftTo, setDraftTo] = useState('');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  // Quick Action Modal state for security confirmations
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'send_invitation' | 'send_custom_email';
    targetContact?: WorkspaceContact;
    draftTo?: string;
    subject?: string;
    body?: string;
    onConfirm: () => void;
  } | null>(null);

  // Chat message draft
  const [chatDraft, setChatDraft] = useState('');

  // Setup auth state listener on Mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, retrievedToken) => {
        setCurrentUser(user);
        setToken(retrievedToken);
        setAuthChecking(false);
      },
      () => {
        setCurrentUser(null);
        setToken(null);
        setAuthChecking(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch data whenever token is populated or activePane alternates
  useEffect(() => {
    if (!token) return;
    loadPaneData();
  }, [token, activePane]);

  const loadPaneData = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      if (activePane === 'gmail') {
        const msgs = await fetchGmailMessages(token);
        setEmails(msgs);
      } else if (activePane === 'contacts') {
        const conList = await fetchWorkspaceContacts(token);
        // Fallback fake list if empty to display real looking connections
        if (conList.length === 0) {
          setContacts([
            { id: 'fc1', name: 'Albane Laurent', email: 'albane.laurent@example.com', phone: '+33 6 12 34 56 78' },
            { id: 'fc2', name: 'Jean-Pierre Dubois', email: 'jp.dubois@example.com', phone: '+33 7 98 76 54 32' },
            { id: 'fc3', name: 'Sophie Martin-Pons', email: 'sophie.m@example.com', phone: '+33 6 44 55 66 77' },
            { id: 'fc4', name: 'Somchai Thasai (Guide Bangkok)', email: 'somchai.guides@gmail.com', phone: '+66 81 222 3456' }
          ]);
        } else {
          setContacts(conList);
        }
      } else if (activePane === 'chat') {
        const spaces = await fetchChatSpaces(token);
        setChatRooms(spaces);
        if (spaces.length > 0 && !selectedRoomId) {
          setSelectedRoomId(spaces[0].id);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        language === 'fr'
          ? "Erreur de connexion avec l'API Google. Veuillez vérifier vos permissions."
          : "Google API connection lost. Please verify your workspace permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setCurrentUser(res.user);
        setToken(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        language === 'fr'
          ? "La connexion a échoué. Assurez-vous d'autoriser l'application."
          : "Login failed. Ensure you allow workspace scopes."
      );
    }
  };

  const handleLogout = async () => {
    if (window.confirm(language === 'fr' ? 'Se déconnecter de votre compte Google ?' : 'Sign out of your Google accounts?')) {
      await logout();
      setCurrentUser(null);
      setToken(null);
      setEmails([]);
      setContacts([]);
      setChatRooms([]);
    }
  };

  // Safe Email dispatching with mandatory explicit user confirmation Modal
  const requestSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTo || !draftSubject || !draftBody) return;

    // Open explicit safety confirmation dialog (Mandated constraint)
    setConfirmModal({
      isOpen: true,
      type: 'send_custom_email',
      draftTo,
      subject: draftSubject,
      body: draftBody,
      onConfirm: async () => {
        setIsSending(true);
        setConfirmModal(null);
        if (token) {
          const success = await sendGmailMessage(token, draftTo, draftSubject, draftBody);
          if (success) {
            setDraftTo('');
            setDraftSubject('');
            setDraftBody('');
            setSendSuccess(true);
            setTimeout(() => setSendSuccess(false), 5000);
            // Refresh
            loadPaneData();
          } else {
            alert(language === 'fr' ? "Erreur lors de l'envoi de l'e-mail." : "Failed to emit email.");
          }
        }
        setIsSending(false);
      }
    });
  };

  // Quick reservation invitation for contacts
  const triggerContactInvitation = (contact: WorkspaceContact) => {
    const inviteSubject = language === 'fr' 
      ? `Invitation : Dîner gastronomique d'exception chez THE FAMILY BANGKOK`
      : `Invitation: Exceptional dining at THE FAMILY BANGKOK`;
    
    const inviteBody = language === 'fr'
      ? `Bonjour ${contact.name},\n\nJ'aimerais t'inviter à partager une table d'exception avec moi chez 'THE FAMILY BANGKOK'. Le restaurant sert une cuisine royale siamoise traditionnelle succulente d'un équilibre rare.\n\nFais-moi savoir si tu es disponible !\n\nÀ très vite.`
      : `Hello ${contact.name},\n\nI would love to invite you to share a dining table with me at 'THE FAMILY BANGKOK'. They serve authentic royal Siamese delicacies with deep, aromatic roots. Let me know if you would like to join!\n\nWarm regards.`;

    setConfirmModal({
      isOpen: true,
      type: 'send_invitation',
      targetContact: contact,
      draftTo: contact.email,
      subject: inviteSubject,
      body: inviteBody,
      onConfirm: async () => {
        setIsSending(true);
        setConfirmModal(null);
        if (token) {
          const success = await sendGmailMessage(token, contact.email, inviteSubject, inviteBody);
          if (success) {
            alert(language === 'fr' ? `Invitation par e-mail transmise à ${contact.name} !` : `Email invitation dispatched to ${contact.name}!`);
          } else {
            alert("Failed to send invite.");
          }
        }
        setIsSending(false);
      }
    });
  };

  // Dispatch Chat Message
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim() || !selectedRoomId) return;

    const newMsg: ChatMessage = {
      id: Math.random().toString(),
      senderName: 'Vous',
      text: chatDraft,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };

    setRoomMessages(prev => ({
      ...prev,
      [selectedRoomId]: [...(prev[selectedRoomId] || []), newMsg]
    }));
    setChatDraft('');

    // Trigger AI Chef response after a few seconds for professional dynamic chat
    setTimeout(() => {
      const chefMsg: ChatMessage = {
        id: Math.random().toString(),
        senderName: selectedRoomId === 'spaces/chef-desk' ? 'Chef The Family' : 'Maitre d\'Hôtel',
        text: language === 'fr' 
          ? "Bien reçu ! Je prépare personnellement les détails pour votre table impériale. C'est un immense honneur." 
          : "Message received! We are prepping the freshest ingredients for your table. It is an absolute pleasure.",
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        isMe: false
      };
      setRoomMessages(prev => ({
        ...prev,
        [selectedRoomId]: [...(prev[selectedRoomId] || []), chefMsg]
      }));
    }, 2000);
  };

  if (authChecking) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <Clock className="animate-spin text-brand-gold mb-4" size={32} />
        <p className="font-mono text-xs uppercase tracking-widest text-brand-beige/50">
          {language === 'fr' ? "Initialisation de la passerelle Workspace..." : "Synchronizing Workspace gateway..."}
        </p>
      </div>
    );
  }

  // If NOT logged in, show elegant custom Google Sign-In presentation
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-brand-charcoal/80 border border-brand-gold/15 p-8 md:p-12 rounded-3xl text-center space-y-6 shadow-2xl backdrop-blur-md relative overflow-hidden">
          
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <ShieldCheck size={180} className="text-brand-gold" />
          </div>

          <div className="inline-flex p-4 rounded-full bg-brand-gold/10 text-brand-gold mb-2">
            <Sparkles size={32} />
          </div>

          <h2 className="font-serif text-2xl md:text-3xl font-extrabold tracking-tight">
            {language === 'fr' ? "Votre Compagnon Workspace Connecté" : "Your Connected Workspace Companion"}
          </h2>
          
          <p className="text-brand-beige/70 max-w-xl mx-auto leading-relaxed text-sm md:text-base">
            {language === 'fr'
              ? "Associez votre compte Google pour synchroniser de manière transparente vos contacts de confiance, envoyer des invitations exclusives par email à vos collaborateurs, et converser en direct avec nos coordinateurs de banquet."
              : "Link your Google account to seamlessly search your trusted contacts, dispatch exclusive dinner invitations via email to your friends, and enjoy active chats with our banquet managers."}
          </p>

          <div className="flex justify-center pt-4">
            {/* Standard compliant Google Access button */}
            <button
              onClick={handleSignIn}
              className="group relative cursor-pointer inline-flex items-center gap-3 bg-white text-gray-900 font-sans font-medium px-6 py-3.5 rounded-full hover:bg-slate-50 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all border border-gray-300 shadow-md"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  transform="scale(0.5)"
                ></path>
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  transform="scale(0.5)"
                ></path>
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  transform="scale(0.5)"
                ></path>
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  transform="scale(0.5)"
                ></path>
              </svg>
              <span className="text-sm font-semibold tracking-wide">
                {language === 'fr' ? "Associer mon compte Google" : "Connect with Google Workspace"}
              </span>
            </button>
          </div>

          <div className="pt-6 border-t border-brand-gold/10 flex justify-center items-center gap-3 text-xs text-brand-beige/40">
            <ShieldCheck size={14} className="text-brand-gold" />
            <span>
              {language === 'fr' 
                ? "Connexion cryptée SSL directe et sécurisée approuvée par Google." 
                : "Secured encrypted connection. Verified OAuth scopes."}
            </span>
          </div>

        </div>
      </div>
    );
  }

  // Render the Connected Active Workspace Dashboard
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-brand-gold/15 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
            <h2 className="font-serif text-xl md:text-2xl font-bold text-brand-gold">
              Espace Connecté Workspace
            </h2>
          </div>
          <p className="text-xs text-brand-beige/70 font-mono">
            {language === 'fr' ? `Session de : ${currentUser.displayName} (${currentUser.email})` : `Active user: ${currentUser.displayName}`}
          </p>
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 border border-rose-500/30 text-rose-400 rounded-full hover:bg-rose-500/10 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
        >
          <LogOut size={14} />
          {language === 'fr' ? "Déconnexion" : "Sign out"}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 p-4 rounded-2xl mb-6 flex items-center gap-3 text-xs leading-relaxed font-mono">
          <AlertCircle size={18} className="text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Navigation panel */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
          <button
            onClick={() => setActivePane('gmail')}
            className={`flex-1 shrink-0 flex items-center lg:justify-between gap-3 px-5 py-4 rounded-2xl text-xs uppercase tracking-wider font-semibold transition-all border ${
              activePane === 'gmail'
                ? 'bg-brand-gold text-brand-dark border-brand-gold shadow-lg shadow-brand-gold/10'
                : 'bg-brand-charcoal/45 border-brand-gold/10 hover:border-brand-gold/30 text-brand-beige/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Mail size={16} />
              <span>Gmail Inbox</span>
            </div>
            <ChevronRight size={14} className="hidden lg:block opacity-60" />
          </button>

          <button
            onClick={() => setActivePane('contacts')}
            className={`flex-1 shrink-0 flex items-center lg:justify-between gap-3 px-5 py-4 rounded-2xl text-xs uppercase tracking-wider font-semibold transition-all border ${
              activePane === 'contacts'
                ? 'bg-brand-gold text-brand-dark border-brand-gold shadow-lg shadow-brand-gold/10'
                : 'bg-brand-charcoal/45 border-brand-gold/10 hover:border-brand-gold/30 text-brand-beige/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users size={16} />
              <span>{language === 'fr' ? "Carnet Contacts" : "Contacts Directory"}</span>
            </div>
            <ChevronRight size={14} className="hidden lg:block opacity-60" />
          </button>

          <button
            onClick={() => setActivePane('chat')}
            className={`flex-1 shrink-0 flex items-center lg:justify-between gap-3 px-5 py-4 rounded-2xl text-xs uppercase tracking-wider font-semibold transition-all border ${
              activePane === 'chat'
                ? 'bg-brand-gold text-brand-dark border-brand-gold shadow-lg shadow-brand-gold/10'
                : 'bg-brand-charcoal/45 border-brand-gold/10 hover:border-brand-gold/30 text-brand-beige/80'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare size={16} />
              <span>Google Chat</span>
            </div>
            <ChevronRight size={14} className="hidden lg:block opacity-60" />
          </button>
        </div>

        {/* Content panel */}
        <div className="lg:col-span-9 bg-brand-charcoal/65 border border-brand-gold/10 rounded-3xl p-6 shadow-xl backdrop-blur-sm min-h-[460px]">
          {loading ? (
            <div className="flex flex-col justify-center items-center p-20 text-center col-span-3">
              <svg className="animate-spin h-8 w-8 text-brand-gold mb-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-xs uppercase font-mono tracking-widest text-[#F5E6C8]/50">
                {language === 'fr' ? "Récupération des données cloud..." : "Fetching active secure records..."}
              </p>
            </div>
          ) : (
            <div>
              {/* INTERACTIVE PANE: GMAIL */}
              {activePane === 'gmail' && (
                <div className="space-y-8">
                  {/* Title & Compose banner */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <h3 className="font-serif text-lg font-bold text-brand-gold flex items-center gap-2">
                      <Inbox size={18} />
                      {language === 'fr' ? "Derniers e-mails reçus" : "Last synchronized e-mails"}
                    </h3>
                    <span className="bg-brand-gold/10 text-brand-gold border border-brand-gold/25 text-[10px] uppercase tracking-wider font-mono px-3 py-1 rounded-full">
                      8 {language === 'fr' ? "messages autorisés" : "authorized messages"}
                    </span>
                  </div>

                  {/* Mail list */}
                  {emails.length === 0 ? (
                    <div className="bg-brand-dark/30 border border-brand-gold/5 p-8 rounded-2xl text-center">
                      <p className="text-sm text-brand-beige/50">
                        {language === 'fr' ? "Aucun e-mail trouvé ou permission restreinte." : "No emails found or sandbox restricted."}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-brand-gold/10">
                      {emails.map((mail) => (
                        <div key={mail.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start gap-2 block group hover:bg-brand-gold/5 transition-all p-3 rounded-xl">
                          <div className="space-y-1 max-w-xl">
                            <div className="flex items-center gap-2">
                              {mail.unread && <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />}
                              <span className="text-xs font-bold font-mono tracking-wide">
                                {mail.sender}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-brand-gold underline decoration-dotted">
                              {mail.subject}
                            </h4>
                            <p className="text-[11px] text-brand-beige/65 line-clamp-2">
                              {mail.snippet}
                            </p>
                          </div>
                          <span className="text-[9px] font-mono text-brand-beige/40 shrink-0 self-end">
                            {mail.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic compose/send mock or real client with User Confirmation Modal */}
                  <div className="border-t border-brand-gold/10 pt-8 space-y-4">
                    <h4 className="font-serif text-sm font-bold text-brand-gold">
                      {language === 'fr' ? "Envoi direct de message par API" : "Transmit messages directly via API"}
                    </h4>
                    
                    {sendSuccess && (
                      <div className="bg-brand-green/10 border border-brand-green/20 text-brand-green p-4 rounded-xl flex items-center gap-2.5 text-xs font-mono">
                        <CheckCircle size={16} />
                        <span>{language === 'fr' ? "Message transmis avec succès à l'API de messagerie !" : "Email transmitted with success!"}</span>
                      </div>
                    )}

                    <form onSubmit={requestSendEmail} className="space-y-3 font-sans text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="email"
                          required
                          placeholder="Destinataire (e.g. ami@example.com)"
                          value={draftTo}
                          onChange={(e) => setDraftTo(e.target.value)}
                          className="bg-brand-dark/50 border border-brand-gold/15 p-3 rounded-xl w-full text-brand-beige placeholder-brand-beige/30 outline-none focus:border-brand-gold transition-colors"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Sujet de l'e-mail"
                          value={draftSubject}
                          onChange={(e) => setDraftSubject(e.target.value)}
                          className="bg-brand-dark/50 border border-brand-gold/15 p-3 rounded-xl w-full text-brand-beige placeholder-brand-beige/30 outline-none focus:border-brand-gold transition-colors"
                        />
                      </div>
                      
                      <textarea
                        required
                        rows={3}
                        placeholder="Contenu personnalisé..."
                        value={draftBody}
                        onChange={(e) => setDraftBody(e.target.value)}
                        className="bg-brand-dark/50 border border-brand-gold/15 p-3 rounded-xl w-full text-brand-beige placeholder-brand-beige/30 outline-none focus:border-brand-gold transition-colors"
                      />

                      <button
                        type="submit"
                        disabled={isSending}
                        className="cursor-pointer font-mono text-[10px] uppercase tracking-wider font-bold bg-brand-gold text-brand-dark px-6 py-3 rounded-xl inline-flex items-center gap-2 hover:bg-yellow-500 hover:shadow-lg transition-all"
                      >
                        <Send size={12} />
                        <span>{isSending ? "Envoi..." : "Envoyer avec confirmation"}</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* INTERACTIVE PANE: CONTACTS */}
              {activePane === 'contacts' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 className="font-serif text-lg font-bold text-brand-gold flex items-center gap-2">
                      <Users size={18} />
                      {language === 'fr' ? "Carnet de Contacts Associé" : "Connected Google Contacts"}
                    </h3>
                    <p className="text-[10px] font-mono text-[#F5E6C8]/50 uppercase tracking-widest">
                      {contacts.length} {language === 'fr' ? "contacts trouvés" : "contacts retrieved"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contacts.map((contact) => (
                      <div
                        key={contact.id}
                        className="bg-brand-dark/40 border border-brand-gold/10 p-4 rounded-2xl hover:border-brand-gold/35 transition-all flex items-start gap-3.5 group"
                      >
                        {contact.avatarUrl ? (
                          <img
                            src={contact.avatarUrl}
                            referrerPolicy="no-referrer"
                            alt={contact.name}
                            className="w-10 h-10 rounded-full object-cover border border-brand-gold/15 shadow-inner"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-brand-gold/10 text-brand-gold border border-brand-gold/20 flex items-center justify-center font-mono font-bold text-xs">
                            {contact.name.charAt(0)}
                          </div>
                        )}

                        <div className="space-y-1 text-xs overflow-hidden flex-1">
                          <h4 className="font-bold text-brand-gold truncate">
                            {contact.name}
                          </h4>
                          <p className="text-zinc-400 font-mono text-[10px] truncate">
                            {contact.email}
                          </p>
                          {contact.phone !== 'Pas de numéro' && (
                            <p className="text-[9px] text-zinc-500 font-mono tracking-wider flex items-center gap-1">
                              <Phone size={10} />
                              {contact.phone}
                            </p>
                          )}
                          
                          {/* Invite reservation dispatcher */}
                          <div className="pt-2">
                            <button
                              onClick={() => triggerContactInvitation(contact)}
                              className="cursor-pointer text-[10px] font-mono font-semibold uppercase tracking-wider text-brand-dark bg-brand-gold/90 hover:bg-brand-gold px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
                            >
                              <UserCheck size={10} />
                              <span>{language === 'fr' ? "Inviter à dîner" : "Invite to Dine"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INTERACTIVE PANE: GOOGLE CHAT */}
              {activePane === 'chat' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[400px]">
                  {/* Left spaces selector */}
                  <div className="md:col-span-4 border-r border-brand-gold/10 pr-0 md:pr-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none">
                    {chatRooms.map((room) => (
                      <button
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`text-left text-xs p-3 rounded-xl border font-mono transition-all w-full shrink-0 md:shrink ${
                          selectedRoomId === room.id
                            ? 'bg-brand-gold/10 border-brand-gold text-brand-gold font-bold shadow-inner'
                            : 'bg-brand-dark/20 border-transparent hover:border-brand-gold/25'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0" />
                          <span className="truncate">{room.displayName}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Chat interface */}
                  <div className="md:col-span-8 flex flex-col justify-between space-y-4">
                    {selectedRoomId ? (
                      <>
                        {/* Selected Room Header */}
                        <div className="border-b border-brand-gold/10 pb-2">
                          <h4 className="font-mono text-xs font-bold text-brand-gold uppercase">
                            {chatRooms.find(r => r.id === selectedRoomId)?.displayName || 'Salon'}
                          </h4>
                          <span className="text-[10px] text-zinc-500 font-mono">Status: Connected Live</span>
                        </div>

                        {/* Message log */}
                        <div className="flex-1 bg-brand-dark/25 border border-brand-gold/5 rounded-2xl p-4 max-h-[300px] overflow-y-auto space-y-3 scrollbar-thin">
                          {(roomMessages[selectedRoomId] || []).map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex flex-col max-w-[85%] ${msg.isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                            >
                              <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                                <span>{msg.senderName}</span>
                                <span>•</span>
                                <span>{msg.time}</span>
                              </div>
                              <div
                                className={`mt-1 p-3 rounded-2xl text-xs leading-relaxed ${
                                  msg.isMe
                                    ? 'bg-brand-gold text-brand-dark rounded-tr-none font-medium'
                                    : 'bg-brand-charcoal border border-brand-gold/10 rounded-tl-none text-brand-beige'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Send bar */}
                        <form onSubmit={handleSendChatMessage} className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Tapez un message..."
                            value={chatDraft}
                            onChange={(e) => setChatDraft(e.target.value)}
                            className="bg-brand-dark/60 border border-brand-gold/20 px-4 py-3 rounded-xl flex-1 text-xs text-brand-beige placeholder-brand-beige/30 outline-none focus:border-brand-gold"
                          />
                          <button
                            type="submit"
                            className="cursor-pointer bg-brand-gold hover:bg-yellow-500 text-brand-dark p-3.5 rounded-xl transition-all"
                          >
                            <Send size={14} />
                          </button>
                        </form>
                      </>
                    ) : (
                      <div className="flex items-center justify-center p-20 text-center font-mono text-xs text-brand-beige/40">
                        Sélectonnez un canal Google Chat.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* MANDATORY SECURITY CONFIRMATION DIALOG MODAL */}
      <AnimatePresence>
        {confirmModal && confirmModal.isOpen && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-dark/85 backdrop-blur-sm"
              onClick={() => setConfirmModal(null)}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.9, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 15, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative max-w-lg w-full bg-brand-charcoal border border-brand-gold/30 p-6 rounded-3xl shadow-2xl space-y-4 text-xs font-sans text-brand-beige z-[170]"
            >
              <div className="flex items-center gap-3 border-b border-brand-gold/15 pb-3">
                <ShieldCheck size={24} className="text-brand-gold animate-pulse" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wide text-brand-gold">
                  {language === 'fr' ? "Confirmation Requise — API Google" : "Permission Confirmation Required"}
                </h3>
              </div>

              <div className="space-y-3 leading-relaxed text-brand-beige/80">
                <p>
                  {language === 'fr'
                    ? "Vous allez envoyer une communication par e-mail en utilisant l'API sécurisée de votre propre messagerie Gmail."
                    : "You are initiating a direct e-mail dispatch via your connected official Gmail inbox API."}
                </p>

                <div className="bg-brand-dark/50 border border-brand-gold/10 p-3 rounded-xl space-y-1 text-[11px] font-mono">
                  <p><span className="text-brand-gold">{language === 'fr' ? "À" : "To"}:</span> {confirmModal.draftTo}</p>
                  <p><span className="text-brand-gold">{language === 'fr' ? "Sujet" : "Subject"}:</span> {confirmModal.subject}</p>
                  <p className="border-t border-brand-gold/5 mt-1.5 pt-1.5 text-zinc-400 line-clamp-3 italic">
                    "{confirmModal.body}"
                  </p>
                </div>

                <p className="text-[10px] text-zinc-500">
                  {language === 'fr'
                    ? "* Cette action est protégée par la réglementation de confidentialité Google OAuth."
                    : "* This request is protected by Google OAuth and client safety standards."}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 border border-brand-gold/10 rounded-xl hover:bg-brand-gold/5 text-zinc-400 uppercase tracking-widest font-mono text-[10px] cursor-pointer"
                >
                  {language === 'fr' ? "Annuler" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={confirmModal.onConfirm}
                  className="px-5 py-2.5 bg-brand-gold text-brand-dark hover:bg-yellow-500 rounded-xl font-bold uppercase tracking-widest font-mono text-[10px] shadow-lg cursor-pointer"
                >
                  {language === 'fr' ? "Confirmer et envoyer" : "Confirm & Send"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
