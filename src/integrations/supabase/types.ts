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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ancora_import_items: {
        Row: {
          affiliate_url: string | null
          brand_text: string | null
          category_id: string | null
          color_text: string | null
          condition: Database["public"]["Enums"]["ais_condition"] | null
          condition_text: string | null
          created_at: string
          currency: string | null
          description: string | null
          description_en: string | null
          description_original: string | null
          id: string
          images: string[]
          language: string | null
          marketplace: string | null
          material_text: string | null
          price: number | null
          primary_image: string | null
          product_id: string | null
          promoted_at: string | null
          provenance: string | null
          raw_payload: Json | null
          reviewed_at: string | null
          signals: Json | null
          size_text: string | null
          source_ref: string
          source_type: Database["public"]["Enums"]["ais_source_type"]
          source_url: string | null
          status: Database["public"]["Enums"]["ais_status"]
          title: string
          title_en: string | null
          title_original: string | null
          translated_at: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_url?: string | null
          brand_text?: string | null
          category_id?: string | null
          color_text?: string | null
          condition?: Database["public"]["Enums"]["ais_condition"] | null
          condition_text?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          description_en?: string | null
          description_original?: string | null
          id?: string
          images?: string[]
          language?: string | null
          marketplace?: string | null
          material_text?: string | null
          price?: number | null
          primary_image?: string | null
          product_id?: string | null
          promoted_at?: string | null
          provenance?: string | null
          raw_payload?: Json | null
          reviewed_at?: string | null
          signals?: Json | null
          size_text?: string | null
          source_ref: string
          source_type: Database["public"]["Enums"]["ais_source_type"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["ais_status"]
          title: string
          title_en?: string | null
          title_original?: string | null
          translated_at?: string | null
        }
        Update: {
          affiliate_url?: string | null
          brand_text?: string | null
          category_id?: string | null
          color_text?: string | null
          condition?: Database["public"]["Enums"]["ais_condition"] | null
          condition_text?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          description_en?: string | null
          description_original?: string | null
          id?: string
          images?: string[]
          language?: string | null
          marketplace?: string | null
          material_text?: string | null
          price?: number | null
          primary_image?: string | null
          product_id?: string | null
          promoted_at?: string | null
          provenance?: string | null
          raw_payload?: Json | null
          reviewed_at?: string | null
          signals?: Json | null
          size_text?: string | null
          source_ref?: string
          source_type?: Database["public"]["Enums"]["ais_source_type"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["ais_status"]
          title?: string
          title_en?: string | null
          title_original?: string | null
          translated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ancora_import_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ancora_import_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: Database["public"]["Enums"]["category_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: Database["public"]["Enums"]["category_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["category_status"]
          updated_at?: string
        }
        Relationships: []
      }
      cron_job_state: {
        Row: {
          cursor_value: number
          job_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cursor_value?: number
          job_name: string
          updated_at?: string
        }
        Update: {
          cursor_value?: number
          job_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      cron_runs: {
        Row: {
          batch_size: number | null
          checked_count: number | null
          created_at: string
          cursor_after: number | null
          cursor_before: number | null
          duration_ms: number | null
          error_message: string | null
          finished_at: string | null
          id: string
          items_processed: number | null
          job_name: string
          ran_at: string
          sold_marked: number | null
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          batch_size?: number | null
          checked_count?: number | null
          created_at?: string
          cursor_after?: number | null
          cursor_before?: number | null
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          items_processed?: number | null
          job_name: string
          ran_at?: string
          sold_marked?: number | null
          started_at?: string | null
          status?: string
        }
        Update: {
          batch_size?: number | null
          checked_count?: number | null
          created_at?: string
          cursor_after?: number | null
          cursor_before?: number | null
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          items_processed?: number | null
          job_name?: string
          ran_at?: string
          sold_marked?: number | null
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      intake_brand_tiers: {
        Row: {
          brand_name: string
          created_at: string | null
          id: string
          notes: string | null
          tier: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          brand_name: string
          created_at?: string | null
          id?: string
          notes?: string | null
          tier: string
          updated_at?: string | null
        }
        Update: {
          brand_name?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          tier?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      intake_configs: {
        Row: {
          active: boolean
          category_ids: string[]
          created_at: string
          id: string
          marketplace: string
          min_price_sek: number
          name: string
          query_terms: string[]
          run_order: number
          segment: Database["public"]["Enums"]["product_segment"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_ids: string[]
          created_at?: string
          id?: string
          marketplace: string
          min_price_sek?: number
          name: string
          query_terms: string[]
          run_order?: number
          segment: Database["public"]["Enums"]["product_segment"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_ids?: string[]
          created_at?: string
          id?: string
          marketplace?: string
          min_price_sek?: number
          name?: string
          query_terms?: string[]
          run_order?: number
          segment?: Database["public"]["Enums"]["product_segment"]
          updated_at?: string
        }
        Relationships: []
      }
      intake_duplicate_candidates: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          id: string
          match_type: string | null
          matched_reference: string | null
          normalized_product_id: string | null
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          match_type?: string | null
          matched_reference?: string | null
          normalized_product_id?: string | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          match_type?: string | null
          matched_reference?: string | null
          normalized_product_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_duplicate_candidates_normalized_product_id_fkey"
            columns: ["normalized_product_id"]
            isOneToOne: false
            referencedRelation: "intake_normalized_products"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_editorial_actions: {
        Row: {
          action_type: string | null
          changed_fields: Json | null
          created_at: string | null
          editor_id: string | null
          id: string
          new_state: string | null
          normalized_product_id: string | null
          override_reason: string | null
          previous_state: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          changed_fields?: Json | null
          created_at?: string | null
          editor_id?: string | null
          id?: string
          new_state?: string | null
          normalized_product_id?: string | null
          override_reason?: string | null
          previous_state?: string | null
        }
        Update: {
          action_type?: string | null
          changed_fields?: Json | null
          created_at?: string | null
          editor_id?: string | null
          id?: string
          new_state?: string | null
          normalized_product_id?: string | null
          override_reason?: string | null
          previous_state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_editorial_actions_normalized_product_id_fkey"
            columns: ["normalized_product_id"]
            isOneToOne: false
            referencedRelation: "intake_normalized_products"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_editorial_briefs: {
        Row: {
          brief_text: string
          created_at: string
          id: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief_text: string
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          brief_text?: string
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      intake_evaluations: {
        Row: {
          decision: string | null
          evaluated_at: string | null
          hard_flags: Json | null
          id: string
          model_version: string | null
          normalized_product_id: string | null
          prompt_version: string | null
          reasons: Json | null
          rules_version: string | null
          score_total: number | null
          soft_flags: Json | null
          subscores: Json | null
        }
        ComputedFields: never
        Insert: {
          decision?: string | null
          evaluated_at?: string | null
          hard_flags?: Json | null
          id?: string
          model_version?: string | null
          normalized_product_id?: string | null
          prompt_version?: string | null
          reasons?: Json | null
          rules_version?: string | null
          score_total?: number | null
          soft_flags?: Json | null
          subscores?: Json | null
        }
        Update: {
          decision?: string | null
          evaluated_at?: string | null
          hard_flags?: Json | null
          id?: string
          model_version?: string | null
          normalized_product_id?: string | null
          prompt_version?: string | null
          reasons?: Json | null
          rules_version?: string | null
          score_total?: number | null
          soft_flags?: Json | null
          subscores?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_evaluations_normalized_product_id_fkey"
            columns: ["normalized_product_id"]
            isOneToOne: false
            referencedRelation: "intake_normalized_products"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_normalized_products: {
        Row: {
          affiliate_url: string | null
          availability_status: string | null
          brand: string | null
          category: string | null
          color: string | null
          condition: string | null
          confidence: Json | null
          created_at: string | null
          currency: string | null
          current_queue_state: string | null
          description_clean: string | null
          description_raw: string | null
          external_id: string | null
          id: string
          image_urls: Json | null
          material: string | null
          partner_id: string | null
          price: number | null
          raw_listing_id: string | null
          segment: Database["public"]["Enums"]["product_segment"]
          size: string | null
          source: string
          style_tags: Json | null
          subcategory: string | null
          title_clean: string | null
          title_raw: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_url?: string | null
          availability_status?: string | null
          brand?: string | null
          category?: string | null
          color?: string | null
          condition?: string | null
          confidence?: Json | null
          created_at?: string | null
          currency?: string | null
          current_queue_state?: string | null
          description_clean?: string | null
          description_raw?: string | null
          external_id?: string | null
          id?: string
          image_urls?: Json | null
          material?: string | null
          partner_id?: string | null
          price?: number | null
          raw_listing_id?: string | null
          segment?: Database["public"]["Enums"]["product_segment"]
          size?: string | null
          source: string
          style_tags?: Json | null
          subcategory?: string | null
          title_clean?: string | null
          title_raw?: string | null
          updated_at?: string | null
        }
        Update: {
          affiliate_url?: string | null
          availability_status?: string | null
          brand?: string | null
          category?: string | null
          color?: string | null
          condition?: string | null
          confidence?: Json | null
          created_at?: string | null
          currency?: string | null
          current_queue_state?: string | null
          description_clean?: string | null
          description_raw?: string | null
          external_id?: string | null
          id?: string
          image_urls?: Json | null
          material?: string | null
          partner_id?: string | null
          price?: number | null
          raw_listing_id?: string | null
          segment?: Database["public"]["Enums"]["product_segment"]
          size?: string | null
          source?: string
          style_tags?: Json | null
          subcategory?: string | null
          title_clean?: string | null
          title_raw?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_normalized_products_raw_listing_id_fkey"
            columns: ["raw_listing_id"]
            isOneToOne: false
            referencedRelation: "intake_raw_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_raw_listings: {
        Row: {
          checksum: string | null
          external_id: string | null
          id: string
          import_run_id: string | null
          imported_at: string | null
          partner_id: string | null
          raw_payload: NonNullable<Json>
          source: string
        }
        ComputedFields: never
        Insert: {
          checksum?: string | null
          external_id?: string | null
          id?: string
          import_run_id?: string | null
          imported_at?: string | null
          partner_id?: string | null
          raw_payload: NonNullable<Json>
          source: string
        }
        Update: {
          checksum?: string | null
          external_id?: string | null
          id?: string
          import_run_id?: string | null
          imported_at?: string | null
          partner_id?: string | null
          raw_payload?: NonNullable<Json>
          source?: string
        }
        Relationships: []
      }
      intake_run_logs: {
        Row: {
          completed_at: string | null
          draft_approved_count: number | null
          error_count: number | null
          id: string
          items_fetched: number | null
          items_processed: number | null
          rate_limit_count: number | null
          review_count: number | null
          rules_rejected_count: number | null
          run_type: string | null
          source: string | null
          started_at: string | null
          status: string | null
          summary: Json | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          draft_approved_count?: number | null
          error_count?: number | null
          id?: string
          items_fetched?: number | null
          items_processed?: number | null
          rate_limit_count?: number | null
          review_count?: number | null
          rules_rejected_count?: number | null
          run_type?: string | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          summary?: Json | null
        }
        Update: {
          completed_at?: string | null
          draft_approved_count?: number | null
          error_count?: number | null
          id?: string
          items_fetched?: number | null
          items_processed?: number | null
          rate_limit_count?: number | null
          review_count?: number | null
          rules_rejected_count?: number | null
          run_type?: string | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          summary?: Json | null
        }
        Relationships: []
      }
      products: {
        Row: {
          additional_images: Json | null
          affiliate_auto_handling: boolean | null
          affiliate_checked_via: string | null
          affiliate_last_checked_at: string | null
          affiliate_status: string | null
          affiliate_url: string | null
          ancora_select_source:
            | Database["public"]["Enums"]["ancora_select_source"]
            | null
          brand: string
          brand_original: string | null
          category_id: string | null
          color: string | null
          color_original: string | null
          color_sv: string | null
          condition: string | null
          condition_original: string | null
          condition_sv: string | null
          created_at: string
          description: string | null
          description_en: string | null
          description_original: string | null
          description_sv: string | null
          id: string
          image: string
          import_queued_at: string | null
          import_retry_count: number | null
          in_weekly_edit: boolean
          language: string | null
          marketplace: string | null
          material: string | null
          material_original: string | null
          material_sv: string | null
          name: string
          name_en: string | null
          name_original: string | null
          name_sv: string | null
          price: string
          segment: Database["public"]["Enums"]["product_segment"]
          size: string | null
          size_sv: string | null
          slug: string | null
          sort_order: number | null
          status: Database["public"]["Enums"]["product_status"]
          subcategory: string | null
          tradera_item_id: string | null
          translated_at: string | null
          unpublished_reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_images?: Json | null
          affiliate_auto_handling?: boolean | null
          affiliate_checked_via?: string | null
          affiliate_last_checked_at?: string | null
          affiliate_status?: string | null
          affiliate_url?: string | null
          ancora_select_source?:
            | Database["public"]["Enums"]["ancora_select_source"]
            | null
          brand: string
          brand_original?: string | null
          category_id?: string | null
          color?: string | null
          color_original?: string | null
          color_sv?: string | null
          condition?: string | null
          condition_original?: string | null
          condition_sv?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_original?: string | null
          description_sv?: string | null
          id?: string
          image: string
          import_queued_at?: string | null
          import_retry_count?: number | null
          in_weekly_edit?: boolean
          language?: string | null
          marketplace?: string | null
          material?: string | null
          material_original?: string | null
          material_sv?: string | null
          name: string
          name_en?: string | null
          name_original?: string | null
          name_sv?: string | null
          price: string
          segment?: Database["public"]["Enums"]["product_segment"]
          size?: string | null
          size_sv?: string | null
          slug?: string | null
          sort_order?: number | null
          status?: Database["public"]["Enums"]["product_status"]
          subcategory?: string | null
          tradera_item_id?: string | null
          translated_at?: string | null
          unpublished_reason?: string | null
          updated_at?: string
        }
        Update: {
          additional_images?: Json | null
          affiliate_auto_handling?: boolean | null
          affiliate_checked_via?: string | null
          affiliate_last_checked_at?: string | null
          affiliate_status?: string | null
          affiliate_url?: string | null
          ancora_select_source?:
            | Database["public"]["Enums"]["ancora_select_source"]
            | null
          brand?: string
          brand_original?: string | null
          category_id?: string | null
          color?: string | null
          color_original?: string | null
          color_sv?: string | null
          condition?: string | null
          condition_original?: string | null
          condition_sv?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_original?: string | null
          description_sv?: string | null
          id?: string
          image?: string
          import_queued_at?: string | null
          import_retry_count?: number | null
          in_weekly_edit?: boolean
          language?: string | null
          marketplace?: string | null
          material?: string | null
          material_original?: string | null
          material_sv?: string | null
          name?: string
          name_en?: string | null
          name_original?: string | null
          name_sv?: string | null
          price?: string
          segment?: Database["public"]["Enums"]["product_segment"]
          size?: string | null
          size_sv?: string | null
          slug?: string | null
          sort_order?: number | null
          status?: Database["public"]["Enums"]["product_status"]
          subcategory?: string | null
          tradera_item_id?: string | null
          translated_at?: string | null
          unpublished_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          title: string
          updated_at: string
          video_link: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          title: string
          updated_at?: string
          video_link?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          title?: string
          updated_at?: string
          video_link?: string | null
        }
        Relationships: []
      }
      site_analytics: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          page_path: string
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          page_path: string
          visitor_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          page_path?: string
          visitor_id?: string | null
        }
        Relationships: []
      }
      stadsmissionen_auto_import_configs: {
        Row: {
          active: boolean
          brands: string[]
          colors: string[]
          config_key: string
          created_at: string
          id: string
          last_run_at: string | null
          last_run_status: string | null
          last_run_summary: NonNullable<Json>
          materials: string[]
          running_started_at: string | null
          target_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          brands?: string[]
          colors?: string[]
          config_key?: string
          created_at?: string
          id?: string
          last_run_at?: string | null
          last_run_status?: string | null
          last_run_summary?: NonNullable<Json>
          materials?: string[]
          running_started_at?: string | null
          target_count?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          brands?: string[]
          colors?: string[]
          config_key?: string
          created_at?: string
          id?: string
          last_run_at?: string | null
          last_run_status?: string | null
          last_run_summary?: NonNullable<Json>
          materials?: string[]
          running_started_at?: string | null
          target_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      story_views: {
        Row: {
          id: string
          ip_hash: string | null
          story_id: string
          user_agent_hash: string | null
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_hash?: string | null
          story_id: string
          user_agent_hash?: string | null
          viewed_at?: string
        }
        Update: {
          id?: string
          ip_hash?: string | null
          story_id?: string
          user_agent_hash?: string | null
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "style_guides"
            referencedColumns: ["id"]
          },
        ]
      }
      style_guides: {
        Row: {
          author: string | null
          body: string
          created_at: string
          focal_point: string | null
          id: string
          image: string
          intro_text: string
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["story_status"]
          title: string
          unpublished_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          body: string
          created_at?: string
          focal_point?: string | null
          id?: string
          image: string
          intro_text: string
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["story_status"]
          title: string
          unpublished_at?: string | null
          updated_at?: string
        }
        Update: {
          author?: string | null
          body?: string
          created_at?: string
          focal_point?: string | null
          id?: string
          image?: string
          intro_text?: string
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["story_status"]
          title?: string
          unpublished_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tradera_api_usage: {
        Row: {
          call_count: number
          created_at: string
          id: string
          updated_at: string
          usage_date: string
        }
        ComputedFields: never
        Insert: {
          call_count?: number
          created_at?: string
          id?: string
          updated_at?: string
          usage_date?: string
        }
        Update: {
          call_count?: number
          created_at?: string
          id?: string
          updated_at?: string
          usage_date?: string
        }
        Relationships: []
      }
      tradera_cache: {
        Row: {
          cache_key: string
          cache_type: string
          cache_version: number
          created_at: string
          expires_at: string
          fetched_at: string
          id: string
          raw_payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          cache_type: string
          cache_version?: number
          created_at?: string
          expires_at?: string
          fetched_at?: string
          id?: string
          raw_payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          cache_type?: string
          cache_version?: number
          created_at?: string
          expires_at?: string
          fetched_at?: string
          id?: string
          raw_payload?: NonNullable<Json>
        }
        Relationships: []
      }
      tradera_retry_jobs: {
        Row: {
          attempt_count: number
          completed_at: string | null
          created_at: string
          id: string
          item_payload: NonNullable<Json>
          last_error: string | null
          max_attempts: number
          retry_after: string
          source_ref: string
          source_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          item_payload?: NonNullable<Json>
          last_error?: string | null
          max_attempts?: number
          retry_after?: string
          source_ref: string
          source_type?: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          item_payload?: NonNullable<Json>
          last_error?: string | null
          max_attempts?: number
          retry_after?: string
          source_ref?: string
          source_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      translation_usage: {
        Row: {
          chars_used: number
          day_utc: string
          items_used: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chars_used?: number
          day_utc?: string
          items_used?: number
          updated_at?: string
        }
        Update: {
          chars_used?: number
          day_utc?: string
          items_used?: number
          updated_at?: string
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
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      weekly_edit_products: {
        Row: {
          created_at: string
          id: string
          product_id: string
          sort_order: number
          weekly_edit_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          weekly_edit_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          weekly_edit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_edit_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_edit_products_weekly_edit_id_fkey"
            columns: ["weekly_edit_id"]
            isOneToOne: false
            referencedRelation: "weekly_edits"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_edits: {
        Row: {
          created_at: string
          id: string
          long_intro: string | null
          short_intro: string | null
          slug: string
          status: Database["public"]["Enums"]["weekly_edit_status"]
          three_ways_to_wear: NonNullable<Json>
          title: string
          updated_at: string
          week_label: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          long_intro?: string | null
          short_intro?: string | null
          slug: string
          status?: Database["public"]["Enums"]["weekly_edit_status"]
          three_ways_to_wear?: NonNullable<Json>
          title: string
          updated_at?: string
          week_label?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          long_intro?: string | null
          short_intro?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["weekly_edit_status"]
          three_ways_to_wear?: NonNullable<Json>
          title?: string
          updated_at?: string
          week_label?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_cron_job_exists: { Args: { p_job_name: string }; Returns: boolean }
      get_admin_analytics_summary: {
        Args: {
          p_chart_end?: string
          p_chart_start?: string
          p_end?: string
          p_source?: string
          p_start?: string
        }
        Returns: Json
      }
      get_product_popularity: {
        Args: { rolling_days?: number }
        Returns: {
          click_count: number
          product_id: string
        }[]
      }
      get_unique_visitors: {
        Args: { p_bot_threshold?: number; p_end?: string; p_start?: string }
        Returns: {
          day: string
          unique_visitors: number
        }[]
      }
      get_unique_visitors_total: {
        Args: { p_bot_threshold?: number; p_end?: string; p_start?: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      setup_cron_vault: {
        Args: { p_service_key: string; p_supabase_url: string }
        Returns: Json
      }
      tradera_get_usage: { Args: Record<PropertyKey, never>; Returns: Json }
      tradera_increment_usage: { Args: { daily_limit?: number }; Returns: Json }
    }
    Enums: {
      ais_condition: "new" | "excellent" | "good" | "fair" | "unknown"
      ais_source_type:
        | "tradera"
        | "ebay"
        | "manual"
        | "csv"
        | "other"
        | "vintagesphere"
      ais_status: "draft" | "reviewed" | "promoted" | "discarded"
      ancora_select_source: "tradera"
      app_role: "admin" | "moderator" | "user"
      category_status: "draft" | "published"
      product_segment: "womenswear" | "menswear"
      product_status:
        | "active"
        | "sold"
        | "published"
        | "draft"
        | "pending_import"
        | "review_required"
      story_status: "draft" | "published" | "archived"
      weekly_edit_status: "draft" | "scheduled" | "published"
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
      ais_condition: ["new", "excellent", "good", "fair", "unknown"],
      ais_source_type: [
        "tradera",
        "ebay",
        "manual",
        "csv",
        "other",
        "vintagesphere",
      ],
      ais_status: ["draft", "reviewed", "promoted", "discarded"],
      ancora_select_source: ["tradera"],
      app_role: ["admin", "moderator", "user"],
      category_status: ["draft", "published"],
      product_segment: ["womenswear", "menswear"],
      product_status: [
        "active",
        "sold",
        "published",
        "draft",
        "pending_import",
        "review_required",
      ],
      story_status: ["draft", "published", "archived"],
      weekly_edit_status: ["draft", "scheduled", "published"],
    },
  },
} as const
