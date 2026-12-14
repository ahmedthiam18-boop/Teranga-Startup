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
      application_events: {
        Row: {
          actor_id: string | null
          application_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["application_status"] | null
          id: string
          note: string
          to_status: Database["public"]["Enums"]["application_status"]
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          application_id: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: string
          note?: string
          to_status: Database["public"]["Enums"]["application_status"]
        }
        Update: {
          actor_id?: string | null
          application_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["application_status"] | null
          id?: string
          note?: string
          to_status?: Database["public"]["Enums"]["application_status"]
        }
        Relationships: [
          {
            foreignKeyName: "application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          created_at: string
          criteria_answers: NonNullable<Json>
          id: string
          opportunity_id: string
          pitch: string
          review_note: string
          reviewed_by: string | null
          status: Database["public"]["Enums"]["application_status"]
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criteria_answers?: NonNullable<Json>
          id?: string
          opportunity_id: string
          pitch?: string
          review_note?: string
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          criteria_answers?: NonNullable<Json>
          id?: string
          opportunity_id?: string
          pitch?: string
          review_note?: string
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      commercial_audit: {
        Row: {
          actor_id: string | null
          after_data: NonNullable<Json>
          before_data: Json | null
          created_at: string
          entity: string
          entity_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          after_data: NonNullable<Json>
          before_data?: Json | null
          created_at?: string
          entity: string
          entity_id: string
          id?: string
        }
        Update: {
          actor_id?: string | null
          after_data?: NonNullable<Json>
          before_data?: Json | null
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
        }
        Relationships: []
      }
      commercial_offers: {
        Row: {
          active: boolean
          audience: string
          cta: string
          description: string
          features: NonNullable<Json>
          key: string
          name: string
          period: string
          position: number
          price: number | null
          quote_only: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          audience: string
          cta?: string
          description?: string
          features?: NonNullable<Json>
          key: string
          name: string
          period?: string
          position?: number
          price?: number | null
          quote_only?: boolean
          updated_at?: string
        }
        Update: {
          active?: boolean
          audience?: string
          cta?: string
          description?: string
          features?: NonNullable<Json>
          key?: string
          name?: string
          period?: string
          position?: number
          price?: number | null
          quote_only?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      commercial_requests: {
        Row: {
          contact_name: string
          created_at: string
          email: string
          id: string
          kind: string
          message: string
          notes: string
          offer_key: string
          organization: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_name: string
          created_at?: string
          email: string
          id?: string
          kind: string
          message?: string
          notes?: string
          offer_key: string
          organization: string
          status?: string
          updated_at?: string
        }
        Update: {
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          kind?: string
          message?: string
          notes?: string
          offer_key?: string
          organization?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      commercial_subscriptions: {
        Row: {
          end_date: string | null
          id: string
          notes: string
          offer_key: string
          organization: string
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          end_date?: string | null
          id?: string
          notes?: string
          offer_key: string
          organization: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          end_date?: string | null
          id?: string
          notes?: string
          offer_key?: string
          organization?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commercial_subscriptions_offer_key_fkey"
            columns: ["offer_key"]
            isOneToOne: false
            referencedRelation: "commercial_offers"
            referencedColumns: ["key"]
          },
        ]
      }
      commercial_trials: {
        Row: {
          converted_at: string | null
          ends_at: string | null
          id: string
          notes: string
          offer_key: string
          requested_at: string
          started_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          converted_at?: string | null
          ends_at?: string | null
          id?: string
          notes?: string
          offer_key: string
          requested_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          converted_at?: string | null
          ends_at?: string | null
          id?: string
          notes?: string
          offer_key?: string
          requested_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      diagnostic_report_access: {
        Row: {
          amount_fcfa: number
          confirmation_method: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          product_key: string
          provider: string | null
          provider_reference: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_fcfa: number
          confirmation_method?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          product_key?: string
          provider?: string | null
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_fcfa?: number
          confirmation_method?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          product_key?: string
          provider?: string | null
          provider_reference?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ecosystem_org_events: {
        Row: {
          actor_id: string
          created_at: string
          from_status: string | null
          id: string
          note: string
          org_id: string
          to_status: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string
          org_id: string
          to_status: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string
          org_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecosystem_org_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "ecosystem_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ecosystem_org_reviews: {
        Row: {
          checklist: NonNullable<Json>
          internal_notes: string
          org_id: string
          review_reason: string
          updated_at: string
          validated_at: string | null
          validated_by: string | null
        }
        ComputedFields: never
        Insert: {
          checklist?: NonNullable<Json>
          internal_notes?: string
          org_id: string
          review_reason?: string
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          checklist?: NonNullable<Json>
          internal_notes?: string
          org_id?: string
          review_reason?: string
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ecosystem_org_reviews_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: true
            referencedRelation: "ecosystem_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ecosystem_organizations: {
        Row: {
          category: string
          city: string
          created_at: string
          created_by: string
          description: string
          id: string
          logo_url: string | null
          name: string
          region: string
          slug: string
          source_url: string | null
          status: string
          updated_at: string
          verification_source: string
          verified_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          city?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          logo_url?: string | null
          name: string
          region?: string
          slug: string
          source_url?: string | null
          status?: string
          updated_at?: string
          verification_source?: string
          verified_at?: string | null
          website?: string | null
        }
        Update: {
          category?: string
          city?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          logo_url?: string | null
          name?: string
          region?: string
          slug?: string
          source_url?: string | null
          status?: string
          updated_at?: string
          verification_source?: string
          verified_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      ecosystem_proposal_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          note: string
          proposal_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          note?: string
          proposal_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          note?: string
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecosystem_proposal_events_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "ecosystem_proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      ecosystem_proposals: {
        Row: {
          category: string
          city: string
          created_at: string
          description: string
          fingerprint: string
          id: string
          internal_notes: string
          name: string
          organization_id: string | null
          region: string
          rejection_reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_url: string
          status: string
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          category: string
          city: string
          created_at?: string
          description: string
          fingerprint: string
          id?: string
          internal_notes?: string
          name: string
          organization_id?: string | null
          region: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url: string
          status?: string
          updated_at?: string
          website: string
        }
        Update: {
          category?: string
          city?: string
          created_at?: string
          description?: string
          fingerprint?: string
          id?: string
          internal_notes?: string
          name?: string
          organization_id?: string | null
          region?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url?: string
          status?: string
          updated_at?: string
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecosystem_proposals_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "ecosystem_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      entrepreneur_diagnostics: {
        Row: {
          answers: NonNullable<Json>
          completed_at: string | null
          created_at: string
          status: string
          step: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          status?: string
          step?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          status?: string
          step?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entrepreneur_diagnostics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      entrepreneur_profiles: {
        Row: {
          commune: string
          created_at: string
          department: string
          description: string
          is_public: boolean
          region: string
          sector: string
          stage: string
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          commune?: string
          created_at?: string
          department?: string
          description?: string
          is_public?: boolean
          region?: string
          sector?: string
          stage?: string
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Update: {
          commune?: string
          created_at?: string
          department?: string
          description?: string
          is_public?: boolean
          region?: string
          sector?: string
          stage?: string
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entrepreneur_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          opportunity_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          opportunity_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          opportunity_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      growth_media: {
        Row: {
          author_id: string
          created_at: string
          duration_seconds: number | null
          height: number | null
          id: string
          kind: string
          mime: string
          size_bytes: number
          storage_path: string
          task_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          kind: string
          mime: string
          size_bytes: number
          storage_path: string
          task_id: string
          width?: number | null
        }
        Update: {
          author_id?: string
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          kind?: string
          mime?: string
          size_bytes?: number
          storage_path?: string
          task_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "growth_media_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_metrics: {
        Row: {
          author_id: string
          channel: string
          classification: string
          created_at: string
          data_origin: string
          id: string
          measured_at: string
          metric_kind: string
          name: string
          source: string
          task_id: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          channel?: string
          classification: string
          created_at?: string
          data_origin?: string
          id?: string
          measured_at?: string
          metric_kind?: string
          name: string
          source: string
          task_id?: string | null
          value: number
        }
        Update: {
          author_id?: string
          channel?: string
          classification?: string
          created_at?: string
          data_origin?: string
          id?: string
          measured_at?: string
          metric_kind?: string
          name?: string
          source?: string
          task_id?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "growth_metrics_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_settings: {
        Row: {
          acquisition_value_prop: string
          ai_pause_reason: string | null
          audiences: string
          brand_name: string
          budget_fcfa: number
          cta_base_url: string | null
          cta_label: string
          id: string
          networks: string[]
          objectives: string
          tone: string
          updated_at: string
          updated_by: string | null
          validation_mode: string
          weekly_target: number
        }
        ComputedFields: never
        Insert: {
          acquisition_value_prop?: string
          ai_pause_reason?: string | null
          audiences?: string
          brand_name?: string
          budget_fcfa?: number
          cta_base_url?: string | null
          cta_label?: string
          id?: string
          networks?: string[]
          objectives?: string
          tone?: string
          updated_at?: string
          updated_by?: string | null
          validation_mode?: string
          weekly_target?: number
        }
        Update: {
          acquisition_value_prop?: string
          ai_pause_reason?: string | null
          audiences?: string
          brand_name?: string
          budget_fcfa?: number
          cta_base_url?: string | null
          cta_label?: string
          id?: string
          networks?: string[]
          objectives?: string
          tone?: string
          updated_at?: string
          updated_by?: string | null
          validation_mode?: string
          weekly_target?: number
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
          cta_url: string
          executed_at: string | null
          format: string
          hashtags: string
          hook: string
          id: string
          manual_publication_note: string | null
          manual_published_at: string | null
          manual_published_by: string | null
          media_revision: number
          objective: string
          pillar: string
          revision: number
          status: string
          task_type: string
          title: string
          tone: string
          updated_at: string
          visual_brief: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          audience?: string
          author_id?: string
          body?: string
          channel?: string
          created_at?: string
          cta_url?: string
          executed_at?: string | null
          format?: string
          hashtags?: string
          hook?: string
          id?: string
          manual_publication_note?: string | null
          manual_published_at?: string | null
          manual_published_by?: string | null
          media_revision?: number
          objective?: string
          pillar?: string
          revision?: number
          status?: string
          task_type: string
          title: string
          tone?: string
          updated_at?: string
          visual_brief?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          audience?: string
          author_id?: string
          body?: string
          channel?: string
          created_at?: string
          cta_url?: string
          executed_at?: string | null
          format?: string
          hashtags?: string
          hook?: string
          id?: string
          manual_publication_note?: string | null
          manual_published_at?: string | null
          manual_published_by?: string | null
          media_revision?: number
          objective?: string
          pillar?: string
          revision?: number
          status?: string
          task_type?: string
          title?: string
          tone?: string
          updated_at?: string
          visual_brief?: string
        }
        Relationships: []
      }
      growth_video_jobs: {
        Row: {
          author_id: string
          created_at: string
          duration_seconds: number
          error: string
          id: string
          media_id: string | null
          model: string
          prompt: string
          provider_job_id: string
          status: string
          task_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          created_at?: string
          duration_seconds: number
          error?: string
          id?: string
          media_id?: string | null
          model: string
          prompt: string
          provider_job_id: string
          status?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          created_at?: string
          duration_seconds?: number
          error?: string
          id?: string
          media_id?: string | null
          model?: string
          prompt?: string
          provider_job_id?: string
          status?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_video_jobs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "growth_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      insights_daily_counters: {
        Row: {
          day: string
          metric: string
          n: number
        }
        ComputedFields: never
        Insert: {
          day: string
          metric: string
          n?: number
        }
        Update: {
          day?: string
          metric?: string
          n?: number
        }
        Relationships: []
      }
      learning_progress: {
        Row: {
          completed_at: string
          course_slug: string
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          course_slug: string
          lesson_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          course_slug?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          author_name: string
          category: string
          content: string
          cover_image_url: string | null
          created_at: string
          created_by: string
          id: string
          published_at: string | null
          published_by: string | null
          scheduled_for: string | null
          slug: string
          sources: NonNullable<Json>
          status: string
          summary: string
          title: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          category: string
          content: string
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          id?: string
          published_at?: string | null
          published_by?: string | null
          scheduled_for?: string | null
          slug: string
          sources?: NonNullable<Json>
          status?: string
          summary: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          author_name?: string
          category?: string
          content?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          id?: string
          published_at?: string | null
          published_by?: string | null
          scheduled_for?: string | null
          slug?: string
          sources?: NonNullable<Json>
          status?: string
          summary?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          category: string
          created_at: string
          dedupe_key: string
          id: string
          link: string
          message: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          dedupe_key: string
          id?: string
          link: string
          message: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          dedupe_key?: string
          id?: string
          link?: string
          message?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          amount_text: string | null
          created_at: string
          created_by: string
          deadline: string | null
          id: string
          official_url: string | null
          organization: string
          region: string
          sector: string
          source: string
          status: Database["public"]["Enums"]["opportunity_status"]
          summary: string
          title: string
          type: Database["public"]["Enums"]["opportunity_type"]
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_text?: string | null
          created_at?: string
          created_by?: string
          deadline?: string | null
          id?: string
          official_url?: string | null
          organization: string
          region?: string
          sector?: string
          source?: string
          status?: Database["public"]["Enums"]["opportunity_status"]
          summary?: string
          title: string
          type: Database["public"]["Enums"]["opportunity_type"]
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          amount_text?: string | null
          created_at?: string
          created_by?: string
          deadline?: string | null
          id?: string
          official_url?: string | null
          organization?: string
          region?: string
          sector?: string
          source?: string
          status?: Database["public"]["Enums"]["opportunity_status"]
          summary?: string
          title?: string
          type?: Database["public"]["Enums"]["opportunity_type"]
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      opportunity_criteria: {
        Row: {
          id: string
          label: string
          opportunity_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          opportunity_id: string
          position?: number
        }
        Update: {
          id?: string
          label?: string
          opportunity_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_criteria_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        ComputedFields: never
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
      admin_commercial_trial: {
        Args: {
          p_action: string
          p_confirm: boolean
          p_id: string
          p_note: string
        }
        Returns: undefined
      }
      archive_news_article: { Args: { p_id: string }; Returns: undefined }
      commercial_allowed_audiences: {
        Args: { p_uid: string }
        Returns: string[]
      }
      commercial_offer_audience: { Args: { p_key: string }; Returns: string }
      confirm_growth_manual_publication: {
        Args: { p_note?: string; p_revision: number; p_task_id: string }
        Returns: undefined
      }
      delete_growth_media: {
        Args: { p_id: string; p_revision: number }
        Returns: string
      }
      ecosystem_proposal_url_valid: {
        Args: { p_url: string }
        Returns: boolean
      }
      ecosystem_transition: {
        Args: { p_id: string; p_note?: string; p_to: string }
        Returns: undefined
      }
      expire_commercial_trials: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_my_commercial_trial: {
        Args: Record<PropertyKey, never>
        Returns: {
          ends_at: string
          offer_key: string
          requested_at: string
          started_at: string
          status: string
        }[]
      }
      growth_decide: {
        Args: { p_comment?: string; p_decision: string; p_task_id: string }
        Returns: undefined
      }
      growth_media_upload_allowed: {
        Args: { p_path: string }
        Returns: boolean
      }
      growth_platform_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      insights_mask: { Args: { p_value: Json }; Returns: Json }
      insights_summary: {
        Args: {
          p_from: string
          p_region?: string
          p_role?: string
          p_sector?: string
          p_to: string
        }
        Returns: Json
      }
      insights_summary_v2: {
        Args: {
          p_from: string
          p_region?: string
          p_role?: string
          p_sector?: string
          p_to: string
        }
        Returns: Json
      }
      is_open_opportunity: { Args: { _id: string }; Returns: boolean }
      is_published_opportunity: { Args: { _id: string }; Returns: boolean }
      my_commercial_audiences: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      news_sources_valid: { Args: { p_sources: Json }; Returns: boolean }
      publish_news_article: { Args: { p_id: string }; Returns: undefined }
      record_insights_view: {
        Args: { p_metric: string; p_opportunity?: string }
        Returns: undefined
      }
      request_commercial_trial: {
        Args: { p_consent: boolean; p_offer_key: string }
        Returns: string
      }
      review_application: {
        Args: {
          p_application_id: string
          p_decision: Database["public"]["Enums"]["application_status"]
          p_note?: string
        }
        Returns: undefined
      }
      review_ecosystem_proposal: {
        Args: { p_decision: string; p_id: string; p_note?: string }
        Returns: string
      }
      review_growth_revision: {
        Args: {
          p_comment?: string
          p_decision: string
          p_revision: number
          p_task_id: string
        }
        Returns: undefined
      }
      save_admin_opportunity: {
        Args: { p_form: Json; p_id: string }
        Returns: string
      }
      save_candidate_application: {
        Args: {
          p_answers: Json
          p_id: string
          p_pitch: string
          p_submit?: boolean
        }
        Returns: string
      }
      save_commercial: {
        Args: { p_entity: string; p_form: Json; p_id: string }
        Returns: string
      }
      save_ecosystem_proposal_notes: {
        Args: { p_id: string; p_notes: string }
        Returns: undefined
      }
      save_growth_media: {
        Args: {
          p_media: Json
          p_replace_id?: string
          p_revision: number
          p_task_id: string
        }
        Returns: string
      }
      save_growth_proposal: {
        Args: { p_form: Json; p_id: string; p_revision?: number }
        Returns: string
      }
      save_news_article: {
        Args: { p_form: Json; p_id: string }
        Returns: string
      }
      set_opportunity_status: {
        Args: {
          p_id: string
          p_to: Database["public"]["Enums"]["opportunity_status"]
        }
        Returns: undefined
      }
      submit_commercial_request: { Args: { p_form: Json }; Returns: undefined }
      submit_ecosystem_proposal: {
        Args: {
          p_category: string
          p_city: string
          p_description: string
          p_name: string
          p_region: string
          p_source_url: string
          p_website: string
        }
        Returns: undefined
      }
      sync_all_notifications: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sync_my_notifications: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sync_notifications_for: { Args: { p_uid: string }; Returns: number }
    }
    Enums: {
      app_role: "admin"
      application_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "accepted"
        | "rejected"
        | "withdrawn"
      opportunity_status: "draft" | "published" | "archived"
      opportunity_type:
        | "Financement"
        | "Appel à projets"
        | "Formation"
        | "Concours"
        | "Incubation"
        | "Accompagnement"
      product_role:
        | "entrepreneur"
        | "startup"
        | "investor"
        | "partner"
        | "institution"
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
      application_status: [
        "draft",
        "submitted",
        "under_review",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      opportunity_status: ["draft", "published", "archived"],
      opportunity_type: [
        "Financement",
        "Appel à projets",
        "Formation",
        "Concours",
        "Incubation",
        "Accompagnement",
      ],
      product_role: [
        "entrepreneur",
        "startup",
        "investor",
        "partner",
        "institution",
      ],
    },
  },
} as const
