const SUPABASE_URL = 'https://uavwpmvpxgckrnubnqex.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhdndwbXZweGdja3JudWJucWV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMjgyNzQsImV4cCI6MjA4MzcwNDI3NH0.M9yc7xf6v0_PqLomBI48v8UF5SncxK78Z9ZhUqsgVBU';

// Initialize Supabase Client (Requires Supabase CDN script to be loaded first)
// Note: 'supabase' is already declared by the CDN, so we reassign it to the client instance
supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Helper function to check if admin is logged in
function requireAdmin() {
    if (sessionStorage.getItem('admin_logged_in') !== 'true') {
        window.location.href = 'login.html';
    }
}

// Helper to format currency
function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
}

// Helper to format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}
