export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      attachments: {
        Row: {
          created_at: string;
          id: string;
          media_type: string;
          object_path: string;
          size_bytes: number;
          task_id: string;
          uploader_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          media_type: string;
          object_path: string;
          size_bytes: number;
          task_id: string;
          uploader_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          media_type?: string;
          object_path?: string;
          size_bytes?: number;
          task_id?: string;
          uploader_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "attachments_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attachments_uploader_id_fkey";
            columns: ["uploader_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      communities: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          kind: string;
          listed: boolean;
          name: string;
          slug: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          kind?: string;
          listed?: boolean;
          name: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          kind?: string;
          listed?: boolean;
          name?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      community_members: {
        Row: {
          community_id: string;
          created_at: string;
          profile_id: string;
          role: Database["public"]["Enums"]["member_role"];
          status: Database["public"]["Enums"]["member_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          created_at?: string;
          profile_id: string;
          role?: Database["public"]["Enums"]["member_role"];
          status?: Database["public"]["Enums"]["member_status"];
          updated_at?: string;
        };
        Update: {
          community_id?: string;
          created_at?: string;
          profile_id?: string;
          role?: Database["public"]["Enums"]["member_role"];
          status?: Database["public"]["Enums"]["member_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey";
            columns: ["community_id"];
            isOneToOne: false;
            referencedRelation: "communities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "community_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          actor_id: string | null;
          community_id: string | null;
          created_at: string;
          id: string;
          kind: Database["public"]["Enums"]["event_kind"];
          read_at: string | null;
          recipient_id: string;
          task_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          community_id?: string | null;
          created_at?: string;
          id?: string;
          kind: Database["public"]["Enums"]["event_kind"];
          read_at?: string | null;
          recipient_id: string;
          task_id?: string | null;
        };
        Update: {
          actor_id?: string | null;
          community_id?: string | null;
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["event_kind"];
          read_at?: string | null;
          recipient_id?: string;
          task_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_community_id_fkey";
            columns: ["community_id"];
            isOneToOne: false;
            referencedRelation: "communities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      profile_links: {
        Row: {
          created_at: string;
          profile_id: string;
          url: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          profile_id: string;
          url: string;
        };
        Update: {
          created_at?: string;
          profile_id?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profile_links_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profile_skills: {
        Row: {
          created_at: string;
          kind: string;
          profile_id: string;
          skill_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          kind: string;
          profile_id: string;
          skill_id: string;
        };
        Update: {
          created_at?: string;
          kind?: string;
          profile_id?: string;
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profile_skills_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profile_skills_skill_id_fkey";
            columns: ["skill_id"];
            isOneToOne: false;
            referencedRelation: "skills";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_path: string | null;
          bio: string | null;
          created_at: string;
          headline: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          headline?: string | null;
          id: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          headline?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          id: string;
          reason: string;
          reporter_id: string | null;
          status: string;
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          reason: string;
          reporter_id?: string | null;
          status?: string;
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          reason?: string;
          reporter_id?: string | null;
          status?: string;
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      skills: {
        Row: {
          created_at: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      task_applications: {
        Row: {
          applicant_id: string;
          created_at: string;
          message: string | null;
          status: Database["public"]["Enums"]["application_status"];
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          applicant_id: string;
          created_at?: string;
          message?: string | null;
          status?: Database["public"]["Enums"]["application_status"];
          task_id: string;
          updated_at?: string;
        };
        Update: {
          applicant_id?: string;
          created_at?: string;
          message?: string | null;
          status?: Database["public"]["Enums"]["application_status"];
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_applications_applicant_id_fkey";
            columns: ["applicant_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_applications_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      task_comments: {
        Row: {
          author_id: string | null;
          body: string;
          created_at: string;
          id: string;
          kind: string;
          task_id: string;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          body: string;
          created_at?: string;
          id?: string;
          kind?: string;
          task_id: string;
        };
        Update: {
          author_id?: string | null;
          body?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          task_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_comments_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      task_contributors: {
        Row: {
          created_at: string;
          profile_id: string;
          status: Database["public"]["Enums"]["contributor_status"];
          task_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          profile_id: string;
          status?: Database["public"]["Enums"]["contributor_status"];
          task_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          profile_id?: string;
          status?: Database["public"]["Enums"]["contributor_status"];
          task_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_contributors_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_contributors_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      task_interests: {
        Row: {
          created_at: string;
          profile_id: string;
          task_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          profile_id: string;
          task_id: string;
        };
        Update: {
          created_at?: string;
          profile_id?: string;
          task_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_interests_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_interests_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      task_skills: {
        Row: {
          created_at: string;
          skill_id: string;
          task_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          skill_id: string;
          task_id: string;
        };
        Update: {
          created_at?: string;
          skill_id?: string;
          task_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_skills_skill_id_fkey";
            columns: ["skill_id"];
            isOneToOne: false;
            referencedRelation: "skills";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_skills_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          category: string;
          commitment: string | null;
          community_id: string;
          contributors_needed: number;
          created_at: string;
          deadline: string;
          description: string;
          id: string;
          kind: Database["public"]["Enums"]["task_type"];
          owner_id: string;
          reward: string | null;
          status: Database["public"]["Enums"]["task_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          commitment?: string | null;
          community_id: string;
          contributors_needed?: number;
          created_at?: string;
          deadline: string;
          description: string;
          id?: string;
          kind: Database["public"]["Enums"]["task_type"];
          owner_id: string;
          reward?: string | null;
          status?: Database["public"]["Enums"]["task_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          commitment?: string | null;
          community_id?: string;
          contributors_needed?: number;
          created_at?: string;
          deadline?: string;
          description?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["task_type"];
          owner_id?: string;
          reward?: string | null;
          status?: Database["public"]["Enums"]["task_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_community_id_fkey";
            columns: ["community_id"];
            isOneToOne: false;
            referencedRelation: "communities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_community_id_owner_id_fkey";
            columns: ["community_id", "owner_id"];
            isOneToOne: false;
            referencedRelation: "community_members";
            referencedColumns: ["community_id", "profile_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apply_to_task: { Args: { p_message: string; p_task: string }; Returns: undefined };
      close_task: {
        Args: { p_outcome: Database["public"]["Enums"]["task_status"]; p_task: string };
        Returns: undefined;
      };
      create_community: {
        Args: {
          p_description: string;
          p_kind: string;
          p_listed: boolean;
          p_name: string;
          p_slug: string;
        };
        Returns: string;
      };
      decide_application: {
        Args: { p_accept: boolean; p_applicant: string; p_task: string };
        Returns: undefined;
      };
      decide_membership: {
        Args: { p_community: string; p_decision: string; p_profile: string };
        Returns: undefined;
      };
      explore_tasks: {
        Args: {
          p_after?: string;
          p_after_id?: string;
          p_category?: string;
          p_community?: string;
          p_due_before?: string;
          p_kind?: Database["public"]["Enums"]["task_type"];
          p_limit?: number;
          p_matched?: boolean;
          p_q?: string;
          p_skill?: string;
          p_sort?: string;
          p_status?: Database["public"]["Enums"]["task_status"];
        };
        Returns: {
          category: string;
          commitment: string;
          community_name: string;
          community_slug: string;
          contributors_needed: number;
          created_at: string;
          deadline: string;
          description: string;
          id: string;
          kind: Database["public"]["Enums"]["task_type"];
          matches: number;
          owner_id: string;
          owner_name: string;
          reward: string;
          saved: boolean;
          skills: string[];
          status: Database["public"]["Enums"]["task_status"];
          team_size: number;
          title: string;
        }[];
      };
      find_communities: {
        Args: { p_slug?: string };
        Returns: {
          description: string;
          id: string;
          kind: string;
          member_count: number;
          my_role: Database["public"]["Enums"]["member_role"];
          my_status: Database["public"]["Enums"]["member_status"];
          name: string;
          slug: string;
        }[];
      };
      invite_to_task: { Args: { p_profile: string; p_task: string }; Returns: undefined };
      leave_community: { Args: { p_community: string }; Returns: undefined };
      leave_task: { Args: { p_task: string }; Returns: undefined };
      mark_read: { Args: { p_notification?: string }; Returns: undefined };
      post_comment: {
        Args: { p_body: string; p_task: string; p_update?: boolean };
        Returns: string;
      };
      profile_history: {
        Args: { p_profile: string };
        Returns: {
          category: string;
          community_name: string;
          finished_at: string;
          id: string;
          title: string;
          was_owner: boolean;
        }[];
      };
      remove_contributor: { Args: { p_profile: string; p_task: string }; Returns: undefined };
      report_task: { Args: { p_reason: string; p_task: string }; Returns: undefined };
      request_join: {
        Args: { p_slug: string };
        Returns: Database["public"]["Enums"]["member_status"];
      };
      resolve_report: { Args: { p_remove: boolean; p_report: string }; Returns: undefined };
      respond_to_invite: { Args: { p_accept: boolean; p_task: string }; Returns: undefined };
      save_profile: {
        Args: {
          p_bio: string;
          p_headline: string;
          p_interests: string[];
          p_links: string[];
          p_name: string;
          p_skills: string[];
        };
        Returns: string;
      };
      save_task: {
        Args: {
          p_category: string;
          p_commitment: string;
          p_community: string;
          p_deadline: string;
          p_description: string;
          p_kind: Database["public"]["Enums"]["task_type"];
          p_needed: number;
          p_reward: string;
          p_skills: string[];
          p_task?: string;
          p_title: string;
        };
        Returns: string;
      };
      set_saved: { Args: { p_saved: boolean; p_task: string }; Returns: undefined };
      start_task: { Args: { p_task: string }; Returns: undefined };
      withdraw_application: { Args: { p_task: string }; Returns: undefined };
    };
    Enums: {
      application_status: "pending" | "accepted" | "rejected" | "withdrawn";
      contributor_status: "invited" | "active" | "declined" | "removed" | "left";
      event_kind:
        | "application"
        | "accepted"
        | "rejected"
        | "update"
        | "comment"
        | "invitation"
        | "completed"
        | "cancelled"
        | "join_request"
        | "join_approved"
        | "left";
      member_role: "member" | "admin";
      member_status: "pending" | "active" | "suspended" | "left";
      task_status: "open" | "in_progress" | "completed" | "cancelled";
      task_type: "collaboration" | "request" | "volunteer" | "project";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      application_status: ["pending", "accepted", "rejected", "withdrawn"],
      contributor_status: ["invited", "active", "declined", "removed", "left"],
      event_kind: [
        "application",
        "accepted",
        "rejected",
        "update",
        "comment",
        "invitation",
        "completed",
        "cancelled",
        "join_request",
        "join_approved",
        "left",
      ],
      member_role: ["member", "admin"],
      member_status: ["pending", "active", "suspended", "left"],
      task_status: ["open", "in_progress", "completed", "cancelled"],
      task_type: ["collaboration", "request", "volunteer", "project"],
    },
  },
} as const;
