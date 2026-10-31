export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      growth_approvals: {
        Row: {
          actor_id: string
          comment: string
          created_at: string
          decision: string
          id: string
          revision: number
          task_id: string
        }
        Insert: {
          actor_id: string
          comment?: string
          created_at?: string
          decision: string
          id?: string
          revision: number
          task_id: string
        }
        Update: {
          actor_id?: string
          comment?: string
          created_at?: string
          decision?: string
          id?: string
          revision?: number
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_approvals_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          after_data: Json | null
          before_data: Json | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      growth_calendar_items: {
        Row: {
          author_id: string
          created_at: string
          id: string
          planned_at: string
          status: string
          task_id: string
        }
        Insert: {
          author_id?: string
          created_at?: string
          id?: string
          planned_at: string
          status?: string
          task_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          planned_at?: string
          status?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_calendar_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_campaigns: {
        Row: {
          budget_fcfa: number
          campaign_type: string
          created_at: string
          id: string
          task_id: string
        }
        Insert: {
          budget_fcfa?: number
          campaign_type?: string
          created_at?: string
          id?: string
          task_id: string
        }
        Update: {
          budget_fcfa?: number
          campaign_type?: string
          created_at?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_campaigns_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_content: {
        Row: {
          cta: string
          hashtags: string
          id: string
          task_id: string
          updated_at: string
          visual_brief: string
        }
        Insert: {
          cta?: string
          hashtags?: string
          id?: string
          task_id: string
          updated_at?: string
          visual_brief?: string
        }
        Update: {
          cta?: string
          hashtags?: string
          id?: string
          task_id?: string
          updated_at?: string
          visual_brief?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_content_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_integrations: {
        Row: {
          id: string
          status: string
          updated_at: string
        }
        Insert: {
          id: string
          status?: string
          updated_at?: string
        }
        Update: {
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      growth_metrics: {
        Row: {
          author_id: string
          channel: string
          classification: string
          created_at: string
          id: string
          measured_at: string
          name: string
          source: string
          value: number
        }
        Insert: {
          author_id?: string
          channel?: string
          classification: string
          created_at?: string
          id?: string
          measured_at?: string
          name: string
          source: string
          value: number
        }
        Update: {
          author_id?: string
          channel?: string
          classification?: string
          created_at?: string
          id?: string
          measured_at?: string
          name?: string
          source?: string
          value?: number
        }
        Relationships: []
      }
      growth_settings: {
        Row: {
          ai_pause_reason: string | null
          audiences: string
          brand_name: string
          budget_fcfa: number
          id: string
          networks: string[]
          objectives: string
          tone: string
          updated_at: string
          updated_by: string | null
          validation_mode: string
        }
        Insert: {
          ai_pause_reason?: string | null
          audiences?: string
          brand_name?: string
          budget_fcfa?: number
          id?: string
          networks?: string[]
          objectives?: string
          tone?: string
          updated_at?: string
          updated_by?: string | null
          validation_mode?: string
        }
        Update: {
          ai_pause_reason?: string | null
          audiences?: string
          brand_name?: string
          budget_fcfa?: number
          id?: string
          networks?: string[]
          objectives?: string
          tone?: string
          updated_at?: string
          updated_by?: string | null
          validation_mode?: string
        }
        Relationships: []
      }
      growth_tasks: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          audience: string
          author_id: string
          body: string
          channel: string
          created_at: string
          executed_at: string | null
          id: string
          objective: string
          revision: number
          status: string
          task_type: string
          title: string
          tone: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          audience?: string
          author_id?: string
          body?: string
          channel?: string
          created_at?: string
          executed_at?: string | null
          id?: string
          objective?: string
          revision?: number
          status?: string
          task_type: string
          title: string
          tone?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          audience?: string
          author_id?: string
          body?: string
          channel?: string
          created_at?: string
          executed_at?: string | null
          id?: string
          objective?: string
          revision?: number
          status?: string
          task_type?: string
          title?: string
          tone?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["product_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["product_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["product_role"]
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      growth_decide: {
        Args: { p_comment?: string; p_decision: string; p_task_id: string }
        Returns: undefined
      }
      growth_platform_counts: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
      product_role: "entrepreneur" | "startup" | "investor" | "partner"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
      product_role: ["entrepreneur", "startup", "investor", "partner"],
    },
  },
} as const
