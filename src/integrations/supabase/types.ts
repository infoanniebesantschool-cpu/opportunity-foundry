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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      cms_blog_posts: {
        Row: {
          body: string[]
          category: string
          created_at: string
          excerpt: string
          id: string
          image_alt: string
          image_url: string | null
          published: boolean
          published_at: string
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string[]
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          published_at?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string[]
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          published_at?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_events: {
        Row: {
          category: string
          created_at: string
          description: string
          event_date: string | null
          id: string
          image_alt: string
          image_url: string | null
          published: boolean
          recurrence: string | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          event_date?: string | null
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          recurrence?: string | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          event_date?: string | null
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          recurrence?: string | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_gallery: {
        Row: {
          alt: string
          caption: string
          category: string
          created_at: string
          id: string
          image_url: string | null
          published: boolean
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          caption?: string
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          alt?: string
          caption?: string
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      cms_news: {
        Row: {
          body: string[]
          category: string
          created_at: string
          id: string
          image_alt: string
          image_url: string | null
          published: boolean
          published_at: string
          slug: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string[]
          category?: string
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          published_at?: string
          slug: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string[]
          category?: string
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          published_at?: string
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          created_at: string
          hero_eyebrow: string | null
          hero_lead: string | null
          hero_title: string | null
          id: string
          published: boolean
          sections: NonNullable<Json>
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hero_eyebrow?: string | null
          hero_lead?: string | null
          hero_title?: string | null
          id?: string
          published?: boolean
          sections?: NonNullable<Json>
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hero_eyebrow?: string | null
          hero_lead?: string | null
          hero_title?: string | null
          id?: string
          published?: boolean
          sections?: NonNullable<Json>
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_products: {
        Row: {
          available_for_sale: boolean
          category: string
          created_at: string
          currency_code: string
          description: string
          handle: string
          id: string
          images: NonNullable<Json>
          price: number
          published: boolean
          shopify_product_id: string | null
          sku: string | null
          sort_order: number
          title: string
          updated_at: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          available_for_sale?: boolean
          category?: string
          created_at?: string
          currency_code?: string
          description?: string
          handle: string
          id?: string
          images?: NonNullable<Json>
          price?: number
          published?: boolean
          shopify_product_id?: string | null
          sku?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Update: {
          available_for_sale?: boolean
          category?: string
          created_at?: string
          currency_code?: string
          description?: string
          handle?: string
          id?: string
          images?: NonNullable<Json>
          price?: number
          published?: boolean
          shopify_product_id?: string | null
          sku?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Relationships: []
      }
      cms_programs: {
        Row: {
          activities: string[]
          body: string[]
          created_at: string
          id: string
          image_alt: string
          image_url: string | null
          published: boolean
          serves: string
          short: string
          skills: string[]
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activities?: string[]
          body?: string[]
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          serves?: string
          short?: string
          skills?: string[]
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          activities?: string[]
          body?: string[]
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          serves?: string
          short?: string
          skills?: string[]
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_stories: {
        Row: {
          body: string[]
          created_at: string
          id: string
          image_alt: string
          image_url: string | null
          published: boolean
          slug: string
          sort_order: number
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string[]
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string[]
          created_at?: string
          id?: string
          image_alt?: string
          image_url?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          admin_notes: string | null
          created_at: string
          details: NonNullable<Json>
          email: string | null
          enquiry_type: string
          id: string
          message: string
          name: string
          organisation: string | null
          phone: string | null
          status: string
          topic: string | null
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          details?: NonNullable<Json>
          email?: string | null
          enquiry_type: string
          id?: string
          message: string
          name: string
          organisation?: string | null
          phone?: string | null
          status?: string
          topic?: string | null
          updated_at?: string
          website?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          details?: NonNullable<Json>
          email?: string | null
          enquiry_type?: string
          id?: string
          message?: string
          name?: string
          organisation?: string | null
          phone?: string | null
          status?: string
          topic?: string | null
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      donation_receipts: {
        Row: {
          amount: number
          contact: string
          created_at: string
          donor_name: string
          id: string
          method: string
          notes: string | null
          pan: string | null
          status: string
          transaction_date: string | null
          utr: string
          website: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          contact: string
          created_at?: string
          donor_name: string
          id?: string
          method?: string
          notes?: string | null
          pan?: string | null
          status?: string
          transaction_date?: string | null
          utr: string
          website?: string
        }
        Update: {
          amount?: number
          contact?: string
          created_at?: string
          donor_name?: string
          id?: string
          method?: string
          notes?: string | null
          pan?: string | null
          status?: string
          transaction_date?: string | null
          utr?: string
          website?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          donor_address: string | null
          donor_email: string
          donor_name: string
          donor_pan: string | null
          donor_phone: string
          id: string
          reference_code: string
          status: string
          submitted_by: string | null
          utr_number: string
          verified_at: string | null
          wants_80g: boolean
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          donor_address?: string | null
          donor_email: string
          donor_name: string
          donor_pan?: string | null
          donor_phone: string
          id?: string
          reference_code: string
          status?: string
          submitted_by?: string | null
          utr_number: string
          verified_at?: string | null
          wants_80g?: boolean
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          donor_address?: string | null
          donor_email?: string
          donor_name?: string
          donor_pan?: string | null
          donor_phone?: string
          id?: string
          reference_code?: string
          status?: string
          submitted_by?: string | null
          utr_number?: string
          verified_at?: string | null
          wants_80g?: boolean
        }
        Relationships: []
      }
      site_content: {
        Row: {
          content: NonNullable<Json>
          id: string
          section_key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          section_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          section_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_editor: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor"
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
      app_role: ["admin", "editor"],
    },
  },
} as const
