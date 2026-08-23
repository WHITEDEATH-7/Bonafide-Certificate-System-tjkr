import React from 'react';
import * as Lucide from 'lucide-react';

const iconMap = {
    'school': Lucide.GraduationCap,
    'dashboard': Lucide.LayoutDashboard,
    'person': Lucide.User,
    'history': Lucide.History,
    'help': Lucide.HelpCircle,
    'task_alt': Lucide.CheckSquare,
    'description': Lucide.FileText,
    'settings': Lucide.Settings,
    'logout': Lucide.LogOut,
    'login': Lucide.LogIn,
    'menu': Lucide.Menu,
    'notifications': Lucide.Bell,
    'search': Lucide.Search,
    'download': Lucide.Download,
    'inbox': Lucide.Inbox,
    'call': Lucide.Phone,
    'mail': Lucide.Mail,
    'edit_document': Lucide.FileEdit,
    'cancel': Lucide.XCircle,
    'verified': Lucide.CheckCircle2,
    'block': Lucide.Slash,
    'close': Lucide.X,
    'hourglass_empty': Lucide.Hourglass,
    'check_circle': Lucide.CheckCircle2,
    'trending_up': Lucide.TrendingUp,
    'trending_down': Lucide.TrendingDown,
    'verified_user': Lucide.ShieldCheck,
    'lock_open': Lucide.LockOpen,
    'lock': Lucide.Lock,
    'lock_reset': Lucide.KeyRound,
    'arrow_back': Lucide.ArrowLeft,
    'gavel': Lucide.Gavel,
    'checklist': Lucide.ClipboardCheck,
    'warning': Lucide.AlertTriangle,
    'info': Lucide.Info,
    'add_circle': Lucide.PlusCircle,
    'pending_actions': Lucide.Clock,
    'hourglass': Lucide.Hourglass,
    'badge': Lucide.IdCard,
    'visibility': Lucide.Eye,
    'visibility_off': Lucide.EyeOff,
    'phone_iphone': Lucide.Smartphone,
    'contact_page': Lucide.Contact,
    'contact_support': Lucide.HelpCircle,
    'check': Lucide.Check,
    'recommend': Lucide.ThumbsUp,
    'chevron_right': Lucide.ChevronRight,
    'chevron_left': Lucide.ChevronLeft,
    'pending': Lucide.Clock,
    'history_edu': Lucide.BookOpen,
    'check_circle_outline': Lucide.CheckCircle,
    'receipt_long': Lucide.Receipt,
    'shield': Lucide.Shield,
    'receipt': Lucide.Receipt,
    
    // Privacy and Terms page additions
    'policy': Lucide.Shield,
    'database': Lucide.Database,
    'security_update_good': Lucide.ShieldCheck,
    'admin_panel_settings': Lucide.ShieldAlert,
    'share': Lucide.Share2,
    'key': Lucide.Key,
    
    // Remaining dashboard icon additions
    'contact_emergency': Lucide.Contact,
    'upload_file': Lucide.Upload,
    'cloud_upload': Lucide.UploadCloud,
    'arrow_forward': Lucide.ArrowRight,
    'support_agent': Lucide.Headphones,
    'person_search': Lucide.Search,
};

const Icon = ({ name, className = '', size, ...props }) => {
    const LucideIcon = iconMap[name] || Lucide.HelpCircle;
    
    // Lucide react uses 'size' prop (number/string), but we can fallback or handle size style if needed
    // In current spans, style={{ fontSize: X }} is sometimes used. We can extract it or pass size prop.
    return <LucideIcon className={className} size={size} {...props} />;
};

export default Icon;
