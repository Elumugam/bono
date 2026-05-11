export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: "Admin" | "User" | "Lawyer";
          phone: string | null;
          created_at: string;
          is_first_login: boolean;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          role?: "Admin" | "User" | "Lawyer";
          phone?: string | null;
          created_at?: string;
          is_first_login?: boolean;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          role?: "Admin" | "User" | "Lawyer";
          phone?: string | null;
          created_at?: string;
          is_first_login?: boolean;
        };
        Relationships: [];
      };
      lawyers: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          email: string;
          specialization: string;
          bar_number: string;
          experience: number;
          bio: string | null;
          status: "pending" | "approved" | "rejected";
          phone: string | null;
          created_at: string;
          approved_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          email: string;
          specialization: string;
          bar_number: string;
          experience: number;
          bio?: string | null;
          status?: "pending" | "approved" | "rejected";
          phone?: string | null;
          created_at?: string;
          approved_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          email?: string;
          specialization?: string;
          bar_number?: string;
          experience?: number;
          bio?: string | null;
          status?: "pending" | "approved" | "rejected";
          phone?: string | null;
          created_at?: string;
          approved_at?: string | null;
        };
        Relationships: [];
      };
      cases: {
        Row: {
          id: string;
          user_id: string;
          lawyer_id: string | null;
          title: string;
          description: string;
          category: string;
          case_type: "Online" | "Offline";
          status:
            | "Pending"
            | "InProgress"
            | "InReview"
            | "Approved"
            | "Rejected"
            | "Resolved";
          phone: string | null;
          address: string | null;
          lawyer_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lawyer_id?: string | null;
          title: string;
          description: string;
          category: string;
          case_type: "Online" | "Offline";
          status?:
            | "Pending"
            | "InProgress"
            | "InReview"
            | "Approved"
            | "Rejected"
            | "Resolved";
          phone?: string | null;
          address?: string | null;
          lawyer_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lawyer_id?: string | null;
          title?: string;
          description?: string;
          category?: string;
          case_type?: "Online" | "Offline";
          status?:
            | "Pending"
            | "InProgress"
            | "InReview"
            | "Approved"
            | "Rejected"
            | "Resolved";
          phone?: string | null;
          address?: string | null;
          lawyer_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      case_documents: {
        Row: {
          id: string;
          case_id: string;
          url: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          url: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          url?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      helplines: {
        Row: {
          id: string;
          name: string;
          phone_number: string;
          category: string;
          status: "active" | "inactive";
        };
        Insert: {
          id?: string;
          name: string;
          phone_number: string;
          category: string;
          status?: "active" | "inactive";
        };
        Update: {
          id?: string;
          name?: string;
          phone_number?: string;
          category?: string;
          status?: "active" | "inactive";
        };
        Relationships: [];
      };
      case_filing_links: {
        Row: {
          id: string;
          case_type: string;
          title: string;
          url: string;
          description: string;
        };
        Insert: {
          id?: string;
          case_type: string;
          title: string;
          url: string;
          description: string;
        };
        Update: {
          id?: string;
          case_type?: string;
          title?: string;
          url?: string;
          description?: string;
        };
        Relationships: [];
      };
      case_info: {
        Row: {
          id: string;
          category: string;
          definition: string;
          legal_sections: string[];
          solutions: string[];
          steps: string[];
          required_docs: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category: string;
          definition: string;
          legal_sections: string[];
          solutions: string[];
          steps: string[];
          required_docs: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category?: string;
          definition?: string;
          legal_sections?: string[];
          solutions?: string[];
          steps?: string[];
          required_docs?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: "CaseUpdate" | "LawyerAssigned" | "Message" | "System";
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: "CaseUpdate" | "LawyerAssigned" | "Message" | "System";
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          type?: "CaseUpdate" | "LawyerAssigned" | "Message" | "System";
          read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      lawyer_cards: {
        Row: {
          id: string;
          lawyer_id: string;
          lawyer_name: string;
          specialization: string;
          experience: string;
          contact_email: string;
          contact_phone: string;
          profile_image_url: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lawyer_id: string;
          lawyer_name: string;
          specialization: string;
          experience: string;
          contact_email: string;
          contact_phone: string;
          profile_image_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lawyer_id?: string;
          lawyer_name?: string;
          specialization?: string;
          experience?: string;
          contact_email?: string;
          contact_phone?: string;
          profile_image_url?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assignments: {
        Row: {
          id: string;
          case_id: string;
          user_id: string;
          lawyer_id: string;
          status: "active" | "completed";
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          user_id: string;
          lawyer_id: string;
          status?: "active" | "completed";
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          user_id?: string;
          lawyer_id?: string;
          status?: "active" | "completed";
          created_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          case_id: string;
          sender_id: string;
          sender_name: string;
          sender_role: "Admin" | "User" | "Lawyer";
          content: string;
          created_at: string;
          read: boolean;
        };
        Insert: {
          id?: string;
          case_id: string;
          sender_id: string;
          sender_name: string;
          sender_role: "Admin" | "User" | "Lawyer";
          content: string;
          created_at?: string;
          read?: boolean;
        };
        Update: {
          id?: string;
          case_id?: string;
          sender_id?: string;
          sender_name?: string;
          sender_role?: "Admin" | "User" | "Lawyer";
          content?: string;
          created_at?: string;
          read?: boolean;
        };
        Relationships: [];
      };
      case_comments: {
        Row: {
          id: string;
          case_id: string;
          author_id: string;
          author_name: string;
          author_role: "Admin" | "User" | "Lawyer";
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          author_id: string;
          author_name: string;
          author_role: "Admin" | "User" | "Lawyer";
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          author_id?: string;
          author_name?: string;
          author_role?: "Admin" | "User" | "Lawyer";
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      complaints: {
        Row: {
          id: string;
          user_id: string;
          user_name: string;
          subject: string;
          description: string;
          status: "Open" | "Resolved" | "Closed";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          user_name: string;
          subject: string;
          description: string;
          status?: "Open" | "Resolved" | "Closed";
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          user_name?: string;
          subject?: string;
          description?: string;
          status?: "Open" | "Resolved" | "Closed";
          created_at?: string;
        };
        Relationships: [];
      };
      lawyer_requests: {
        Row: {
          id: string;
          user_id: string;
          user_name: string;
          case_details: string;
          phone: string;
          status: "Pending" | "Approved" | "Rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          user_name: string;
          case_details: string;
          phone: string;
          status?: "Pending" | "Approved" | "Rejected";
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          user_name?: string;
          case_details?: string;
          phone?: string;
          status?: "Pending" | "Approved" | "Rejected";
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_: string]: {
        Row: Record<string, unknown>;
        Insert?: Record<string, unknown>;
        Update?: Record<string, unknown>;
        Relationships: never[];
      };
    };
    Functions: {
      [_: string]: {
        Args: Record<string, unknown>;
        Returns: unknown;
      };
    };
    Enums: Record<string, string>;
  };
};
