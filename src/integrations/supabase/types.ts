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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ad_analysis: {
        Row: {
          ad_id: string
          alignment_score: number | null
          category: string | null
          clarity_score: number | null
          copy_score: number | null
          created_at: string
          creative_score: number | null
          cta_score: number | null
          emotional_intensity_score: number | null
          first_impression_score: number | null
          funnel_stage: string | null
          hook_score: number | null
          id: string
          improved_cta: string | null
          improved_hooks: Json | null
          improvement_suggestions: Json | null
          longevity_score: number | null
          offer_score: number | null
          overall_score: number | null
          pain_score: number | null
          proof_score: number | null
          psychological_triggers: Json | null
          scroll_stop_score: number | null
          structure_score: number | null
          visual_clarity_score: number | null
        }
        Insert: {
          ad_id: string
          alignment_score?: number | null
          category?: string | null
          clarity_score?: number | null
          copy_score?: number | null
          created_at?: string
          creative_score?: number | null
          cta_score?: number | null
          emotional_intensity_score?: number | null
          first_impression_score?: number | null
          funnel_stage?: string | null
          hook_score?: number | null
          id?: string
          improved_cta?: string | null
          improved_hooks?: Json | null
          improvement_suggestions?: Json | null
          longevity_score?: number | null
          offer_score?: number | null
          overall_score?: number | null
          pain_score?: number | null
          proof_score?: number | null
          psychological_triggers?: Json | null
          scroll_stop_score?: number | null
          structure_score?: number | null
          visual_clarity_score?: number | null
        }
        Update: {
          ad_id?: string
          alignment_score?: number | null
          category?: string | null
          clarity_score?: number | null
          copy_score?: number | null
          created_at?: string
          creative_score?: number | null
          cta_score?: number | null
          emotional_intensity_score?: number | null
          first_impression_score?: number | null
          funnel_stage?: string | null
          hook_score?: number | null
          id?: string
          improved_cta?: string | null
          improved_hooks?: Json | null
          improvement_suggestions?: Json | null
          longevity_score?: number | null
          offer_score?: number | null
          overall_score?: number | null
          pain_score?: number | null
          proof_score?: number | null
          psychological_triggers?: Json | null
          scroll_stop_score?: number | null
          structure_score?: number | null
          visual_clarity_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_analysis_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
        ]
      }
      ads: {
        Row: {
          active_days: number | null
          active_end_date: string | null
          active_start_date: string | null
          ad_copy: string | null
          advertiser_name: string
          country: string | null
          created_at: string
          creative_type: string | null
          creative_url: string | null
          cta: string | null
          headline: string | null
          id: string
          landing_page_url: string | null
          raw_meta_data: Json | null
        }
        Insert: {
          active_days?: number | null
          active_end_date?: string | null
          active_start_date?: string | null
          ad_copy?: string | null
          advertiser_name: string
          country?: string | null
          created_at?: string
          creative_type?: string | null
          creative_url?: string | null
          cta?: string | null
          headline?: string | null
          id?: string
          landing_page_url?: string | null
          raw_meta_data?: Json | null
        }
        Update: {
          active_days?: number | null
          active_end_date?: string | null
          active_start_date?: string | null
          ad_copy?: string | null
          advertiser_name?: string
          country?: string | null
          created_at?: string
          creative_type?: string | null
          creative_url?: string | null
          cta?: string | null
          headline?: string | null
          id?: string
          landing_page_url?: string | null
          raw_meta_data?: Json | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
