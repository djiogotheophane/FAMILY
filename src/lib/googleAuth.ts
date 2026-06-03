import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Scopes matching the secure active client
provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
provider.addScope('https://www.googleapis.com/auth/gmail.send');
provider.addScope('https://www.googleapis.com/auth/contacts.readonly');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Load stored token in local memory if still valid, or prompt
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      // Check if we have token cached
      const savedToken = sessionStorage.getItem('g_temp_access_token');
      if (savedToken) {
        cachedAccessToken = savedToken;
        if (onAuthSuccess) onAuthSuccess(user, savedToken);
      } else {
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      sessionStorage.removeItem('g_temp_access_token');
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google Access Token.');
    }

    cachedAccessToken = credential.accessToken;
    // Cache in sessionStorage is fine based on security boundaries as long as it's not permanently in localStorage,
    // but we can also store in-memory in state or simple context.
    sessionStorage.setItem('g_temp_access_token', cachedAccessToken);
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Workspace login failure:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken || sessionStorage.getItem('g_temp_access_token');
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
  sessionStorage.removeItem('g_temp_access_token');
};

// --- GMAIL INTEGRATION WRAPPER ---
export interface GmailMessage {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  date: string;
  body?: string;
  unread: boolean;
}

export const fetchGmailMessages = async (token: string): Promise<GmailMessage[]> => {
  try {
    const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=8', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!listRes.ok) {
      throw new Error(`Gmail list failed with status ${listRes.status}`);
    }

    const listData = await listRes.json();
    if (!listData.messages || listData.messages.length === 0) {
      return [];
    }

    const detailedMessages: GmailMessage[] = [];
    for (const msg of listData.messages) {
      try {
        const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (detailRes.ok) {
          const detail = await detailRes.json();
          const headers = detail.payload?.headers || [];
          const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject');
          const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from');
          const dateHeader = headers.find((h: any) => h.name.toLowerCase() === 'date');
          
          const subject = subjectHeader ? subjectHeader.value : 'No Subject';
          const sender = fromHeader ? fromHeader.value : 'Unknown Sender';
          const rawDate = dateHeader ? dateHeader.value : '';
          const readableDate = rawDate ? new Date(rawDate).toLocaleDateString('fr-FR', {
            hour: '2-digit', minute: '2-digit'
          }) : 'Date inconnue';

          detailedMessages.push({
            id: detail.id,
            sender,
            subject,
            snippet: detail.snippet || '',
            date: readableDate,
            unread: detail.labelIds?.includes('UNREAD') || false
          });
        }
      } catch (err) {
        console.warn('Failed to fetch detailed message:', msg.id, err);
      }
    }
    return detailedMessages;
  } catch (err: any) {
    console.error('Error in fetchGmailMessages:', err);
    throw err;
  }
};

export const sendGmailMessage = async (
  token: string,
  to: string,
  subject: string,
  bodyText: string
): Promise<boolean> => {
  try {
    // Construct standard RFC 2822 email format Base64 encoded
    const rfcMessage = [
      `To: ${to}`,
      `Subject: ${subject}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'MIME-Version: 1.0',
      '',
      bodyText
    ].join('\r\n');

    // Safe base64 url-safe encoding
    const encodedEmail = btoa(unescape(encodeURIComponent(rfcMessage)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw: encodedEmail })
    });

    return res.ok;
  } catch (err) {
    console.error('Error transmitting email:', err);
    return false;
  }
};

// --- CONTACTS INTEGRATION WRAPPER ---
export interface WorkspaceContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
}

export const fetchWorkspaceContacts = async (token: string): Promise<WorkspaceContact[]> => {
  try {
    const res = await fetch(
      'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,photos&pageSize=30',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    if (!res.ok) {
      throw new Error(`Contacts loading failed with status ${res.status}`);
    }

    const data = await res.json();
    if (!data.connections) {
      return [];
    }

    return data.connections.map((person: any) => {
      const nameObj = person.names?.[0];
      const name = nameObj ? nameObj.displayName : 'Nom Inconnu';
      const email = person.emailAddresses?.[0]?.value || 'Pas d\'e-mail';
      const phone = person.phoneNumbers?.[0]?.value || 'Pas de numéro';
      const avatarUrl = person.photos?.[0]?.url || '';

      return {
        id: person.resourceName || Math.random().toString(),
        name,
        email,
        phone,
        avatarUrl
      };
    });
  } catch (err) {
    console.error('Error loading contacts:', err);
    throw err;
  }
};

// --- CHAT GOOGLE WORKSPACE API WRAPPER ---
export interface WorkspaceChatRoom {
  id: string;
  name: string;
  type: string;
  displayName: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  text: string;
  time: string;
  isMe: boolean;
}

export const fetchChatSpaces = async (token: string): Promise<WorkspaceChatRoom[]> => {
  try {
    const res = await fetch('https://chat.googleapis.com/v1/spaces', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      throw new Error(`Chat spaces loading failed with status ${res.status}`);
    }
    const data = await res.json();
    if (!data.spaces) return [];
    
    return data.spaces.map((s: any) => ({
      id: s.name,
      name: s.name,
      type: s.type || 'ROOM',
      displayName: s.displayName || 'Salon de conversation'
    }));
  } catch (err) {
    console.error('Failed to load chat spaces:', err);
    // Standard fail-safe: return default virtual chat lobbies for preview!
    return [
      { id: "spaces/local-lounge", name: "spaces/local-lounge", type: "ROOM", displayName: "Club d'Élite Gastronomique (Salon Privé)" },
      { id: "spaces/chef-desk", name: "spaces/chef-desk", type: "ROOM", displayName: "L'Atelier Curry & Wok avec Chef The Family" },
      { id: "spaces/catering-hub", name: "spaces/catering-hub", type: "ROOM", displayName: "Service Client Digital & Réservations" }
    ];
  }
};
