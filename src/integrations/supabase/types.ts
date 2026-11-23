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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      assignment_submissions: {
        Row: {
          answer: string
          assignment_id: string
          created_at: string
          feedback: string | null
          id: string
          link_url: string | null
          status: string
          user_email: string | null
          user_id: string
        }
        Insert: {
          answer: string
          assignment_id: string
          created_at?: string
          feedback?: string | null
          id?: string
          link_url?: string | null
          status?: string
          user_email?: string | null
          user_id: string
        }
        Update: {
          answer?: string
          assignment_id?: string
          created_at?: string
          feedback?: string | null
          id?: string
          link_url?: string | null
          status?: string
          user_email?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          course_id: string
          created_at: string
          due_date: string | null
          id: string
          instructions: string | null
          is_active: boolean
          title: string
        }
        Insert: {
          course_id: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          title?: string
        }
        Relationships: []
      }
      banned_users: {
        Row: {
          banned_at: string
          banned_by: string | null
          id: string
          reason: string
          user_id: string
        }
        Insert: {
          banned_at?: string
          banned_by?: string | null
          id?: string
          reason?: string
          user_id: string
        }
        Update: {
          banned_at?: string
          banned_by?: string | null
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      community_messages: {
        Row: {
          content: string | null
          created_at: string
          id: string
          is_admin: boolean
          is_pinned: boolean
          media_name: string | null
          media_type: string | null
          media_url: string | null
          reply_to_id: string | null
          sender_avatar: string | null
          sender_name: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          is_admin?: boolean
          is_pinned?: boolean
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          reply_to_id?: string | null
          sender_avatar?: string | null
          sender_name: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          is_admin?: boolean
          is_pinned?: boolean
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          reply_to_id?: string | null
          sender_avatar?: string | null
          sender_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "community_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "community_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          id: string
          sort_order: number
          title: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      course_payments: {
        Row: {
          amount_inr: number
          course_id: string
          created_at: string
          currency: string
          customer_mobile: string | null
          gateway_response: Json | null
          id: string
          order_id: string
          payment_url: string | null
          provider: string
          provider_payment_id: string | null
          status: string
          txn_id: string | null
          unlocked: boolean
          updated_at: string
          user_id: string
          utr: string | null
        }
        Insert: {
          amount_inr: number
          course_id: string
          created_at?: string
          currency?: string
          customer_mobile?: string | null
          gateway_response?: Json | null
          id?: string
          order_id: string
          payment_url?: string | null
          provider?: string
          provider_payment_id?: string | null
          status?: string
          txn_id?: string | null
          unlocked?: boolean
          updated_at?: string
          user_id: string
          utr?: string | null
        }
        Update: {
          amount_inr?: number
          course_id?: string
          created_at?: string
          currency?: string
          customer_mobile?: string | null
          gateway_response?: Json | null
          id?: string
          order_id?: string
          payment_url?: string | null
          provider?: string
          provider_payment_id?: string | null
          status?: string
          txn_id?: string | null
          unlocked?: boolean
          updated_at?: string
          user_id?: string
          utr?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_payments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          course_id: string
          created_at: string
          id: string
          question: string
          user_email: string | null
          user_id: string
          video_id: string | null
        }
        Insert: {
          answer?: string | null
          answered_at?: string | null
          course_id: string
          created_at?: string
          id?: string
          question: string
          user_email?: string | null
          user_id: string
          video_id?: string | null
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          course_id?: string
          created_at?: string
          id?: string
          question?: string
          user_email?: string | null
          user_id?: string
          video_id?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          created_at: string
          description: string | null
          duration: string | null
          external_link: string | null
          features: string[] | null
          id: string
          image_url: string | null
          instructor: string | null
          is_active: boolean | null
          language: string | null
          learning_outcomes: string[]
          level: string | null
          original_price: string | null
          pdf_url: string | null
          price: string | null
          requirements: string[]
          tag: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration?: string | null
          external_link?: string | null
          features?: string[] | null
          id?: string
          image_url?: string | null
          instructor?: string | null
          is_active?: boolean | null
          language?: string | null
          learning_outcomes?: string[]
          level?: string | null
          original_price?: string | null
          pdf_url?: string | null
          price?: string | null
          requirements?: string[]
          tag?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration?: string | null
          external_link?: string | null
          features?: string[] | null
          id?: string
          image_url?: string | null
          instructor?: string | null
          is_active?: boolean | null
          language?: string | null
          learning_outcomes?: string[]
          level?: string | null
          original_price?: string | null
          pdf_url?: string | null
          price?: string | null
          requirements?: string[]
          tag?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          course_id: string
          enrolled_at: string
          id: string
          status: string
          user_id: string
        }
        Insert: {
          course_id: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_notes: {
        Row: {
          content: string
          course_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          video_id: string | null
        }
        Insert: {
          content: string
          course_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          content?: string
          course_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: []
      }
      live_chat_messages: {
        Row: {
          created_at: string
          id: string
          is_reaction: boolean
          live_class_id: string
          message: string
          msg_type: string
          user_email: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_reaction?: boolean
          live_class_id: string
          message: string
          msg_type?: string
          user_email?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_reaction?: boolean
          live_class_id?: string
          message?: string
          msg_type?: string
          user_email?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_chat_messages_live_class_id_fkey"
            columns: ["live_class_id"]
            isOneToOne: false
            referencedRelation: "live_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      live_classes: {
        Row: {
          class_type: string
          course_id: string | null
          created_at: string
          description: string | null
          ended_at: string | null
          id: string
          is_active: boolean | null
          is_live_now: boolean
          is_paused: boolean
          meeting_link: string | null
          pdf_url: string | null
          pinned_message: string | null
          recording_blob_url: string | null
          recording_ended_at: string | null
          recording_error: string | null
          recording_started_at: string | null
          recording_status: string
          recording_video_id: string | null
          schedule_date: string | null
          schedule_time: string | null
          scheduled_at: string | null
          spots: string | null
          started_at: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          class_type?: string
          course_id?: string | null
          created_at?: string
          description?: string | null
          ended_at?: string | null
          id?: string
          is_active?: boolean | null
          is_live_now?: boolean
          is_paused?: boolean
          meeting_link?: string | null
          pdf_url?: string | null
          pinned_message?: string | null
          recording_blob_url?: string | null
          recording_ended_at?: string | null
          recording_error?: string | null
          recording_started_at?: string | null
          recording_status?: string
          recording_video_id?: string | null
          schedule_date?: string | null
          schedule_time?: string | null
          scheduled_at?: string | null
          spots?: string | null
          started_at?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          class_type?: string
          course_id?: string | null
          created_at?: string
          description?: string | null
          ended_at?: string | null
          id?: string
          is_active?: boolean | null
          is_live_now?: boolean
          is_paused?: boolean
          meeting_link?: string | null
          pdf_url?: string | null
          pinned_message?: string | null
          recording_blob_url?: string | null
          recording_ended_at?: string | null
          recording_error?: string | null
          recording_started_at?: string | null
          recording_status?: string
          recording_video_id?: string | null
          schedule_date?: string | null
          schedule_time?: string | null
          scheduled_at?: string | null
          spots?: string | null
          started_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_classes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          created_at: string
          device_fingerprint: string
          email: string | null
          id: string
          ip_address: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          device_fingerprint: string
          email?: string | null
          id?: string
          ip_address?: string | null
          status: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_fingerprint?: string
          email?: string | null
          id?: string
          ip_address?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payment_gateway_credentials: {
        Row: {
          enabled: boolean
          encrypted_credentials: string
          provider: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          enabled?: boolean
          encrypted_credentials: string
          provider: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          enabled?: boolean
          encrypted_credentials?: string
          provider?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          admin_note: string | null
          amount: string | null
          course_id: string
          created_at: string
          id: string
          payment_id: string | null
          payment_screenshot_url: string | null
          status: string
          telegram_username: string | null
          updated_at: string
          user_email: string
          user_id: string
          user_name: string
          user_phone: string | null
        }
        Insert: {
          admin_note?: string | null
          amount?: string | null
          course_id: string
          created_at?: string
          id?: string
          payment_id?: string | null
          payment_screenshot_url?: string | null
          status?: string
          telegram_username?: string | null
          updated_at?: string
          user_email: string
          user_id: string
          user_name: string
          user_phone?: string | null
        }
        Update: {
          admin_note?: string | null
          amount?: string | null
          course_id?: string
          created_at?: string
          id?: string
          payment_id?: string | null
          payment_screenshot_url?: string | null
          status?: string
          telegram_username?: string | null
          updated_at?: string
          user_email?: string
          user_id?: string
          user_name?: string
          user_phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_requests_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          cta_text: string | null
          description: string | null
          external_link: string | null
          features: string[] | null
          icon: string | null
          id: string
          is_active: boolean | null
          price: string | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta_text?: string | null
          description?: string | null
          external_link?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          price?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_text?: string | null
          description?: string | null
          external_link?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          price?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      recorded_videos: {
        Row: {
          category: string | null
          course_id: string | null
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_active: boolean | null
          is_preview: boolean
          lesson_type: string
          module_id: string | null
          notes: string | null
          reading_content: string | null
          recording_status: string
          resource_label: string | null
          resource_url: string | null
          sort_order: number
          source_live_class_id: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          category?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean | null
          is_preview?: boolean
          lesson_type?: string
          module_id?: string | null
          notes?: string | null
          reading_content?: string | null
          recording_status?: string
          resource_label?: string | null
          resource_url?: string | null
          sort_order?: number
          source_live_class_id?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          category?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean | null
          is_preview?: boolean
          lesson_type?: string
          module_id?: string | null
          notes?: string | null
          reading_content?: string | null
          recording_status?: string
          resource_label?: string | null
          resource_url?: string | null
          sort_order?: number
          source_live_class_id?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recorded_videos_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recorded_videos_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recorded_videos_source_live_class_id_fkey"
            columns: ["source_live_class_id"]
            isOneToOne: false
            referencedRelation: "live_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          id: string
          key: string
          label: string | null
          updated_at: string
          value: string
        }
        Insert: {
          id?: string
          key: string
          label?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          id?: string
          key?: string
          label?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_devices: {
        Row: {
          device_fingerprint: string
          id: string
          ip_address: string | null
          locked_at: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          device_fingerprint: string
          id?: string
          ip_address?: string | null
          locked_at?: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          device_fingerprint?: string
          id?: string
          ip_address?: string | null
          locked_at?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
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
      video_progress: {
        Row: {
          completed: boolean
          duration_seconds: number | null
          id: string
          position_seconds: number
          updated_at: string
          user_id: string
          video_id: string
        }
        Insert: {
          completed?: boolean
          duration_seconds?: number | null
          id?: string
          position_seconds?: number
          updated_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          completed?: boolean
          duration_seconds?: number | null
          id?: string
          position_seconds?: number
          updated_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_progress_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "recorded_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      youtube_videos: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          title: string
          updated_at: string
          youtube_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string
          youtube_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string
          youtube_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_enroll_user: {
        Args: { target_course: string; target_user: string }
        Returns: undefined
      }
      admin_list_bans: {
        Args: never
        Returns: {
          banned_at: string
          email: string
          has_device: boolean
          reason: string
          user_id: string
        }[]
      }
      admin_list_users: {
        Args: never
        Returns: {
          created_at: string
          email: string
          enrollment_count: number
          is_admin: boolean
          user_id: string
        }[]
      }
      admin_recent_email_log: {
        Args: { limit_count?: number }
        Returns: {
          created_at: string
          error_message: string
          message_id: string
          recipient_email: string
          status: string
          template_name: string
        }[]
      }
      admin_reset_device: { Args: { target_user: string }; Returns: undefined }
      admin_set_admin_role: {
        Args: { make_admin: boolean; target_user: string }
        Returns: undefined
      }
      admin_unban_user: {
        Args: { reset_device?: boolean; target_user: string }
        Returns: undefined
      }
      admin_unenroll_user: {
        Args: { target_course: string; target_user: string }
        Returns: undefined
      }
      broadcast_class_reminder: {
        Args: {
          p_html: string
          p_label?: string
          p_subject: string
          p_text: string
        }
        Returns: {
          queued: number
          skipped: number
        }[]
      }
      check_and_lock_device: {
        Args: {
          _device_fingerprint: string
          _ip_address?: string
          _user_agent?: string
        }
        Returns: Json
      }
      claim_admin_role: { Args: never; Returns: boolean }
      community_member_count: { Args: never; Returns: number }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      sync_my_enrollments: { Args: never; Returns: number }
      unlock_course_zapupi: {
        Args: {
          p_gateway_response: Json
          p_order_id: string
          p_txn_id: string
          p_utr: string
        }
        Returns: Json
      }
      unlock_verified_course_payment: {
        Args: { p_order_id: string; p_provider: string; p_verified: Json }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
