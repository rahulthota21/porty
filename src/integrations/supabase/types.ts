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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string
          date: string | null
          description: string | null
          id: string
          link: string | null
          sort_order: number
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string | null
          description?: string | null
          id?: string
          link?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          date?: string | null
          description?: string | null
          id?: string
          link?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bento_tiles: {
        Row: {
          col_span: number
          content: NonNullable<Json>
          created_at: string
          id: string
          row_span: number
          sort_order: number
          title: string | null
          type: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          col_span?: number
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          row_span?: number
          sort_order?: number
          title?: string | null
          type: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          col_span?: number
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          row_span?: number
          sort_order?: number
          title?: string | null
          type?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      beyond_sections: {
        Row: {
          created_at: string
          id: string
          item_count: number | null
          key: string
          sort_order: number
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_count?: number | null
          key: string
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          item_count?: number | null
          key?: string
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      card_settings: {
        Row: {
          created_at: string
          id: string
          intro: string | null
          phone: string | null
          photo_url: string | null
          show_email: boolean
          show_github: boolean
          show_linkedin: boolean
          show_phone: boolean
          show_resume: boolean
          show_website: boolean
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          intro?: string | null
          phone?: string | null
          photo_url?: string | null
          show_email?: boolean
          show_github?: boolean
          show_linkedin?: boolean
          show_phone?: boolean
          show_resume?: boolean
          show_website?: boolean
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          intro?: string | null
          phone?: string | null
          photo_url?: string | null
          show_email?: boolean
          show_github?: boolean
          show_linkedin?: boolean
          show_phone?: boolean
          show_resume?: boolean
          show_website?: boolean
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      changelog_entries: {
        Row: {
          created_at: string
          description: string | null
          entry_date: string
          id: string
          sort_order: number
          title: string
          type: string
          updated_at: string
          version: string | null
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          entry_date?: string
          id?: string
          sort_order?: number
          title: string
          type?: string
          updated_at?: string
          version?: string | null
          visible?: boolean
        }
        Update: {
          created_at?: string
          description?: string | null
          entry_date?: string
          id?: string
          sort_order?: number
          title?: string
          type?: string
          updated_at?: string
          version?: string | null
          visible?: boolean
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      content_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          old_row: NonNullable<Json>
          operation: string
          row_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          old_row: NonNullable<Json>
          operation: string
          row_id: string
          table_name: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          old_row?: NonNullable<Json>
          operation?: string
          row_id?: string
          table_name?: string
        }
        Relationships: []
      }
      currently_items: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
          updated_at: string
          value: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
          value: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
          value?: string
          visible?: boolean
        }
        Relationships: []
      }
      designs: {
        Row: {
          alt: string | null
          category: string | null
          created_at: string
          featured: boolean
          id: string
          image_focus: string | null
          image_url: string | null
          sort_order: number
          story: string | null
          title: string
          tools: string[]
          updated_at: string
          visible: boolean
          year: number | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          category?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          image_focus?: string | null
          image_url?: string | null
          sort_order?: number
          story?: string | null
          title: string
          tools?: string[]
          updated_at?: string
          visible?: boolean
          year?: number | null
        }
        Update: {
          alt?: string | null
          category?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          image_focus?: string | null
          image_url?: string | null
          sort_order?: number
          story?: string | null
          title?: string
          tools?: string[]
          updated_at?: string
          visible?: boolean
          year?: number | null
        }
        Relationships: []
      }
      experience: {
        Row: {
          bullets: string[]
          company: string
          created_at: string
          end_date: string | null
          id: string
          is_current: boolean
          kind: string
          location: string | null
          logo_url: string | null
          role: string
          sort_order: number
          start_date: string | null
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          bullets?: string[]
          company: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          kind?: string
          location?: string | null
          logo_url?: string | null
          role: string
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          visible?: boolean
        }
        Update: {
          bullets?: string[]
          company?: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          kind?: string
          location?: string | null
          logo_url?: string | null
          role?: string
          sort_order?: number
          start_date?: string | null
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      explore_tiles: {
        Row: {
          created_at: string
          id: string
          label: string
          preview_template: string
          sort_order: number
          target: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          preview_template?: string
          sort_order?: number
          target: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          preview_template?: string
          sort_order?: number
          target?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      list_groups: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      list_items: {
        Row: {
          alt: string | null
          created_at: string
          id: string
          image_focus: string | null
          image_url: string | null
          link: string | null
          list_id: string
          name: string
          note: string | null
          sort_order: number
          subtitle: string | null
          tags: string[]
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          id?: string
          image_focus?: string | null
          image_url?: string | null
          link?: string | null
          list_id: string
          name: string
          note?: string | null
          sort_order?: number
          subtitle?: string | null
          tags?: string[]
          updated_at?: string
          visible?: boolean
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: string
          image_focus?: string | null
          image_url?: string | null
          link?: string | null
          list_id?: string
          name?: string
          note?: string | null
          sort_order?: number
          subtitle?: string | null
          tags?: string[]
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
        ]
      }
      lists: {
        Row: {
          created_at: string
          description: string | null
          group_id: string
          id: string
          layout: string
          preview_count: number
          show_ranks: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          group_id: string
          id?: string
          layout?: string
          preview_count?: number
          show_ranks?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          description?: string | null
          group_id?: string
          id?: string
          layout?: string
          preview_count?: number
          show_ranks?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "lists_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "list_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          notified_at: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          notified_at?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          notified_at?: string | null
        }
        Relationships: []
      }
      metrics: {
        Row: {
          created_at: string
          id: string
          label: string
          sort_order: number
          suffix: string | null
          updated_at: string
          value: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          suffix?: string | null
          updated_at?: string
          value: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          suffix?: string | null
          updated_at?: string
          value?: string
          visible?: boolean
        }
        Relationships: []
      }
      next_links: {
        Row: {
          created_at: string
          first_target: string
          id: string
          page: string
          second_target: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_target: string
          id?: string
          page: string
          second_target: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          first_target?: string
          id?: string
          page?: string
          second_target?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          body: string | null
          cover_alt: string | null
          cover_image_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          published_at: string
          slug: string
          sort_order: number
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          cover_alt?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string
          slug: string
          sort_order?: number
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          cover_alt?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string
          slug?: string
          sort_order?: number
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          accent_color: string | null
          case_study: NonNullable<Json>
          cover_image_url: string | null
          created_at: string
          featured: boolean
          github_url: string | null
          id: string
          key_metric: string | null
          key_metric_label: string | null
          live_url: string | null
          period: string | null
          role: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: string
          summary: string | null
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          case_study?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          featured?: boolean
          github_url?: string | null
          id?: string
          key_metric?: string | null
          key_metric_label?: string | null
          live_url?: string | null
          period?: string | null
          role?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: string
          summary?: string | null
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          case_study?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          featured?: boolean
          github_url?: string | null
          id?: string
          key_metric?: string | null
          key_metric_label?: string | null
          live_url?: string | null
          period?: string | null
          role?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: string
          summary?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      publications: {
        Row: {
          abstract: string | null
          authors: string | null
          bibtex: string | null
          created_at: string
          id: string
          pdf_url: string | null
          pub_status: string
          related_project_id: string | null
          sort_order: number
          title: string
          updated_at: string
          url: string | null
          venue: string | null
          visible: boolean
          year: number | null
        }
        ComputedFields: never
        Insert: {
          abstract?: string | null
          authors?: string | null
          bibtex?: string | null
          created_at?: string
          id?: string
          pdf_url?: string | null
          pub_status?: string
          related_project_id?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          url?: string | null
          venue?: string | null
          visible?: boolean
          year?: number | null
        }
        Update: {
          abstract?: string | null
          authors?: string | null
          bibtex?: string | null
          created_at?: string
          id?: string
          pdf_url?: string | null
          pub_status?: string
          related_project_id?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          url?: string | null
          venue?: string | null
          visible?: boolean
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "publications_related_project_id_fkey"
            columns: ["related_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          author: string | null
          created_at: string
          featured: boolean
          id: string
          sort_order: number
          text: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          sort_order?: number
          text: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          author?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          sort_order?: number
          text?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          sort_order: number
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          accent_color: string
          cal_url: string | null
          created_at: string
          dock_enabled: boolean
          effect_decode: boolean
          effect_spotlight: boolean
          email: string | null
          github_url: string | null
          github_username: string | null
          headline: string | null
          id: string
          intro: string | null
          linkedin_url: string | null
          location: string | null
          name: string
          og_image_url: string | null
          resume_url: string | null
          role_label: string | null
          seo_description: string | null
          seo_title: string | null
          status_available: boolean
          status_text: string | null
          timezone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          cal_url?: string | null
          created_at?: string
          dock_enabled?: boolean
          effect_decode?: boolean
          effect_spotlight?: boolean
          email?: string | null
          github_url?: string | null
          github_username?: string | null
          headline?: string | null
          id?: string
          intro?: string | null
          linkedin_url?: string | null
          location?: string | null
          name?: string
          og_image_url?: string | null
          resume_url?: string | null
          role_label?: string | null
          seo_description?: string | null
          seo_title?: string | null
          status_available?: boolean
          status_text?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string
          cal_url?: string | null
          created_at?: string
          dock_enabled?: boolean
          effect_decode?: boolean
          effect_spotlight?: boolean
          email?: string | null
          github_url?: string | null
          github_username?: string | null
          headline?: string | null
          id?: string
          intro?: string | null
          linkedin_url?: string | null
          location?: string | null
          name?: string
          og_image_url?: string | null
          resume_url?: string | null
          role_label?: string | null
          seo_description?: string | null
          seo_title?: string | null
          status_available?: boolean
          status_text?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      social_links: {
        Row: {
          created_at: string
          handle: string | null
          id: string
          platform: string
          show_in_footer: boolean
          show_on_beyond: boolean
          sort_order: number
          updated_at: string
          url: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handle?: string | null
          id?: string
          platform: string
          show_in_footer?: boolean
          show_on_beyond?: boolean
          sort_order?: number
          updated_at?: string
          url: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          handle?: string | null
          id?: string
          platform?: string
          show_in_footer?: boolean
          show_on_beyond?: boolean
          sort_order?: number
          updated_at?: string
          url?: string
          visible?: boolean
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          company: string | null
          created_at: string
          id: string
          name: string
          quote: string
          role: string | null
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          id?: string
          name: string
          quote: string
          role?: string | null
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          id?: string
          name?: string
          quote?: string
          role?: string | null
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      uses_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      uses_items: {
        Row: {
          category_id: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          link: string | null
          name: string
          recommended: boolean
          sort_order: number
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          name: string
          recommended?: boolean
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          link?: string | null
          name?: string
          recommended?: boolean
          sort_order?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "uses_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "uses_categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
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
    Enums: {},
  },
} as const
