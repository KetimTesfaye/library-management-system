import { createContext, useContext, useEffect, useReducer } from 'react';

const ReadingListContext = createContext(null);

const GUEST_STORAGE_KEY = 'library_reading_list_guest';

function getStorageKey(userId) {
  return userId ? `library_reading_list_user_${userId}` : GUEST_STORAGE_KEY;
}

function safeParseList(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getUserIdFromToken() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  if (!token) return null;
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(normalized));
    return decoded.sub || decoded.userId || decoded.id || decoded.email || null;
  } catch {
    return null;
  }
}

function loadInitialItems() {
  const userId = getUserIdFromToken();
  const primary = safeParseList(localStorage.getItem(getStorageKey(userId)));
  if (primary.length > 0 || userId) {
    return primary;
  }
  return safeParseList(localStorage.getItem(GUEST_STORAGE_KEY));
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || !book.id) return state;
      const exists = state.some((item) => item.id === book.id);
      if (exists) return state;
      return [...state, book];
    }
    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload;
      return state.filter((item) => item.id !== targetId);
    }
    case 'CLEAR_LIST': {
      return [];
    }
    case 'SET_LIST': {
      return Array.isArray(action.payload) ? action.payload : [];
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(readingListReducer, undefined, loadInitialItems);

  useEffect(() => {
    const userId = getUserIdFromToken();
    localStorage.setItem(getStorageKey(userId), JSON.stringify(items));
    if (!userId) {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  // Stretch task: merge guest reading list into the authenticated user's list on login
  const mergeGuestReadingList = (userId) => {
    const guestItems = safeParseList(localStorage.getItem(GUEST_STORAGE_KEY));
    const userKey = getStorageKey(userId || getUserIdFromToken());
    const existingUserItems = safeParseList(localStorage.getItem(userKey));

    const mergedMap = new Map();
    for (const item of [...existingUserItems, ...items, ...guestItems]) {
      if (item && item.id !== undefined) {
        mergedMap.set(item.id, item);
      }
    }

    const merged = Array.from(mergedMap.values());
    localStorage.setItem(userKey, JSON.stringify(merged));
    localStorage.removeItem(GUEST_STORAGE_KEY);
    dispatch({ type: 'SET_LIST', payload: merged });
    return merged;
  };

  return (
    <ReadingListContext.Provider
      value={{
        items,
        readingList: items,
        count: items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeGuestReadingList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return ctx;
}

export default ReadingListContext;