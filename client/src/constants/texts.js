// Cale salvare: client/src/constants/texts.js

export const TEXTS = {
    ro: {
        NAVBAR: {
            DASHBOARD: "Tablou de bord",
            PLACES: "Locații Salvate",
            LOGOUT: "Deconectare"
        },
        LOGIN: {
            TITLE: "🔑 Autentificare",
            EMAIL: "Adresă de Email *",
            PASSWORD: "Parolă *",
            BUTTON: "Conectează-te",
            NO_ACCOUNT: "Nu ai un cont?",
            REGISTER_LINK: "Înregistrează-te aici",
            REQUIRED_FIELDS: "Te rugăm să completezi toate câmpurile.",
            ERROR: "Autentificarea a eșuat. Verifică datele introduse."
        },
        REGISTER: {
            TITLE: "📝 Înregistrare Cont Nou",
            NAME: "Nume Complet *",
            EMAIL: "Adresă de Email *",
            PASSWORD: "Parolă *",
            CONFIRM_PASSWORD: "Confirmă Parola *",
            BUTTON: "Creează Contul",
            ALREADY_HAVE_ACCOUNT: "Ai deja un cont?",
            LOGIN_LINK: "Conectează-te aici",
            REQUIRED_FIELDS: "Te rugăm să completezi toate câmpurile.",
            PASSWORD_MISMATCH: "Parolele introduse nu coincid!",
            ERROR: "Înregistrarea a eșuat. Acest email ar putea fi deja utilizat."
        },
        LABELS: {
            LOADING: "Se încarcă...",
            DATES: "📅 Date:",
            DAYS_COUNT: "⏳ Număr de zile:",
            BUDGET: "💰 Buget:",
            PREFERENCES: "⚙️ Preferințe:",
            ITINERARY: "🗺️ Itinerariu",
            UNSPECIFIED: "Nespecificat",
            DRAFT: "Draft",
            GENERATED: "Generat",
            DAY: "zi",
            DAYS: "zile",
            NOT_GENERATED: "Acest itinerariu nu este generat încă. Vrei să îl generezi acum?",
            TRIP_PLANNER_DASHBOARD: "Planificator de Călătorii",
            TOTAL_TRIPS: "Total Călătorii",
            UNIQUE_LOCATIONS: "Locații Unice",
            TOTAL_DAYS: "Total Zile",
            STATUS: "Status:"
        },
        BUTTONS: {
            BACK_DASHBOARD: "⬅️ Înapoi la Dashboard",
            GENERATE_ITINERARY: "✨ Generează Itinerariu",
            REGENERATE_ITINERARY: "Regenerate itinerary",
            GENERATING: "Se generează...",
            LOGOUT: "Deconectare",
            PLAN_NEW_TRIP: "Planifică o Călătorie Nouă",
            VIEW: "Vezi Detalii",
            DELETE: "Șterge"
        },
        MESSAGES: {
            TRIP_NOT_FOUND: "Călătoria nu a fost găsită.",
            LOAD_ERROR: "Nu s-a putut încărca călătoria.",
            CONFIRM_REGENERATE: "Atenție! Acest trip are deja un itinerar generat. Dacă regenerezi, editele tale manuale se vor pierde. Dorești să continui?",
            AI_BANNER: "🤖 Inteligența Artificială îți creează itinerarul perfect... Această operațiune poate dura aproximativ 10-15 secunde. Vă rugăm să nu închideți pagina.",
            GENERATE_SUCCESS: "✨ Itinerariul a fost generat!",
            SAVE_PLACE_ERROR: "⚠️ Nu s-a putut salva locația în MySQL.",
            DELETE_PLACE_ERROR: "⚠️ Nu s-a putut șterge locația.",
            ERROR_LOAD_TRIPS: "Eroare la încărcarea călătoriilor.",
            CONFIRM_DELETE: "Ești sigur că vrei să ștergi această călătorie?",
            ERROR_DELETE_TRIP: "⚠️ Nu s-a putut șterge călătoria."
        }
    },
    en: {
        NAVBAR: {
            DASHBOARD: "Dashboard",
            PLACES: "Saved Places",
            LOGOUT: "Logout"
        },
        LOGIN: {
            TITLE: "🔑 Login",
            EMAIL: "Email Address *",
            PASSWORD: "Password *",
            BUTTON: "Sign In",
            NO_ACCOUNT: "Don't have an account?",
            REGISTER_LINK: "Register here",
            REQUIRED_FIELDS: "Please fill in all fields.",
            ERROR: "Authentication failed. Please check your credentials."
        },
        REGISTER: {
            TITLE: "📝 Register New Account",
            NAME: "Full Name *",
            EMAIL: "Email Address *",
            PASSWORD: "Password *",
            CONFIRM_PASSWORD: "Confirm Password *",
            BUTTON: "Create Account",
            ALREADY_HAVE_ACCOUNT: "Already have an account?",
            LOGIN_LINK: "Login here",
            REQUIRED_FIELDS: "Please fill in all required fields.",
            PASSWORD_MISMATCH: "Passwords do not match!",
            ERROR: "Registration failed. This email might already be in use."
        },
        LABELS: {
            LOADING: "Loading...",
            DATES: "📅 Dates:",
            DAYS_COUNT: "⏳ Duration:",
            BUDGET: "💰 Budget:",
            PREFERENCES: "⚙️ Preferences:",
            ITINERARY: "🗺️ Itinerary",
            UNSPECIFIED: "Unspecified",
            DRAFT: "Draft",
            GENERATED: "Generated",
            DAY: "day",
            DAYS: "days",
            NOT_GENERATED: "This itinerary has not been generated yet. Would you like to generate it now?",
            TRIP_PLANNER_DASHBOARD: "Trip Planner Dashboard",
            TOTAL_TRIPS: "Total Trips",
            UNIQUE_LOCATIONS: "Unique Locations",
            TOTAL_DAYS: "Total Days",
            STATUS: "Status:"
        },
        BUTTONS: {
            BACK_DASHBOARD: "⬅️ Back to Dashboard",
            GENERATE_ITINERARY: "✨ Generate Itinerary",
            REGENERATE_ITINERARY: "Regenerate itinerary",
            GENERATING: "Generating...",
            LOGOUT: "Logout",
            PLAN_NEW_TRIP: "Plan a New Trip",
            VIEW: "View Details",
            DELETE: "Delete"
        },
        MESSAGES: {
            TRIP_NOT_FOUND: "Trip not found.",
            LOAD_ERROR: "Could not load trip details.",
            CONFIRM_REGENERATE: "Warning! This trip already has a generated itinerary. If you regenerate, your manual edits will be lost. Do you want to proceed?",
            AI_BANNER: "🤖 The Artificial Intelligence is creating your perfect itinerary... This may take about 10-15 seconds. Please do not close this page.",
            GENERATE_SUCCESS: "✨ Itinerary has been generated!",
            SAVE_PLACE_ERROR: "⚠️ Could not save location in MySQL.",
            DELETE_PLACE_ERROR: "⚠️ Could not delete location.",
            ERROR_LOAD_TRIPS: "Error loading trips.",
            CONFIRM_DELETE: "Are you sure you want to delete this trip?",
            ERROR_DELETE_TRIP: "⚠️ Could not delete trip."
        }
    }
};