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
      access_codes: {
        Row: {
          can_copy_email: boolean
          can_copy_phone: boolean
          can_print_ext: boolean
          can_print_phone: boolean
          can_send_email: boolean
          can_view_location: boolean
          code: string
          created_at: string
          department_id: string | null
          department_ids: Json | null
          id: string
          is_active: boolean
          label: string | null
          last_active: string | null
          office_id: string | null
          office_ids: Json | null
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          can_copy_email?: boolean
          can_copy_phone?: boolean
          can_print_ext?: boolean
          can_print_phone?: boolean
          can_send_email?: boolean
          can_view_location?: boolean
          code: string
          created_at?: string
          department_id?: string | null
          department_ids?: Json | null
          id?: string
          is_active?: boolean
          label?: string | null
          last_active?: string | null
          office_id?: string | null
          office_ids?: Json | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          can_copy_email?: boolean
          can_copy_phone?: boolean
          can_print_ext?: boolean
          can_print_phone?: boolean
          can_send_email?: boolean
          can_view_location?: boolean
          code?: string
          created_at?: string
          department_id?: string | null
          department_ids?: Json | null
          id?: string
          is_active?: boolean
          label?: string | null
          last_active?: string | null
          office_id?: string | null
          office_ids?: Json | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "access_codes_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_codes_office_id_fkey"
            columns: ["office_id"]
            isOneToOne: false
            referencedRelation: "offices"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          created_by_code_id: string | null
          description: string | null
          id: string
          is_emergency: boolean
          name: string
          office_id: string
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_code_id?: string | null
          description?: string | null
          id?: string
          is_emergency?: boolean
          name: string
          office_id: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_code_id?: string | null
          description?: string | null
          id?: string
          is_emergency?: boolean
          name?: string
          office_id?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_created_by_code_id_fkey"
            columns: ["created_by_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departments_office_id_fkey"
            columns: ["office_id"]
            isOneToOne: false
            referencedRelation: "offices"
            referencedColumns: ["id"]
          },
        ]
      }
      entry_edit_logs: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          department_id: string | null
          editor_code: string | null
          editor_code_id: string | null
          editor_label: string | null
          entry_id: string | null
          entry_snapshot: Json | null
          id: string
          is_read: boolean
          office_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          department_id?: string | null
          editor_code?: string | null
          editor_code_id?: string | null
          editor_label?: string | null
          entry_id?: string | null
          entry_snapshot?: Json | null
          id?: string
          is_read?: boolean
          office_id?: string | null
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          department_id?: string | null
          editor_code?: string | null
          editor_code_id?: string | null
          editor_label?: string | null
          entry_id?: string | null
          entry_snapshot?: Json | null
          id?: string
          is_read?: boolean
          office_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entry_edit_logs_editor_code_id_fkey"
            columns: ["editor_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      office_locations: {
        Row: {
          created_at: string
          created_by_code_id: string | null
          id: string
          name: string
          office_id: string
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_code_id?: string | null
          id?: string
          name: string
          office_id: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_code_id?: string | null
          id?: string
          name?: string
          office_id?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_locations_created_by_code_id_fkey"
            columns: ["created_by_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_locations_office_id_fkey"
            columns: ["office_id"]
            isOneToOne: false
            referencedRelation: "offices"
            referencedColumns: ["id"]
          },
        ]
      }
      offices: {
        Row: {
          created_at: string
          created_by_code_id: string | null
          description: string | null
          id: string
          name: string
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_code_id?: string | null
          description?: string | null
          id?: string
          name: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_code_id?: string | null
          description?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offices_created_by_code_id_fkey"
            columns: ["created_by_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_entries: {
        Row: {
          created_at: string
          created_by_code_id: string | null
          department_id: string
          designation: string | null
          email: string | null
          extension: string
          id: string
          is_new: boolean
          is_new_phone: boolean
          location: string | null
          name: string
          new_ext_date: string | null
          new_ext_from: string | null
          new_ext_to: string | null
          new_phone_date: string | null
          new_phone_from: string | null
          new_phone_to: string | null
          phone: string | null
          shift: string | null
          shift_from: string | null
          shift_to: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_code_id?: string | null
          department_id: string
          designation?: string | null
          email?: string | null
          extension: string
          id?: string
          is_new?: boolean
          is_new_phone?: boolean
          location?: string | null
          name: string
          new_ext_date?: string | null
          new_ext_from?: string | null
          new_ext_to?: string | null
          new_phone_date?: string | null
          new_phone_from?: string | null
          new_phone_to?: string | null
          phone?: string | null
          shift?: string | null
          shift_from?: string | null
          shift_to?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by_code_id?: string | null
          department_id?: string
          designation?: string | null
          email?: string | null
          extension?: string
          id?: string
          is_new?: boolean
          is_new_phone?: boolean
          location?: string | null
          name?: string
          new_ext_date?: string | null
          new_ext_from?: string | null
          new_ext_to?: string | null
          new_phone_date?: string | null
          new_phone_from?: string | null
          new_phone_to?: string | null
          phone?: string | null
          shift?: string | null
          shift_from?: string | null
          shift_to?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "phone_entries_created_by_code_id_fkey"
            columns: ["created_by_code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "phone_entries_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          employee_id: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          employee_id: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          employee_id?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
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
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      access_code_write: {
        Args: {
          _action: string
          _code: string
          _id?: string
          _payload?: Json
          _table: string
        }
        Returns: Json
      }
      clear_entry_edit_logs: { Args: { _code: string }; Returns: number }
      get_profile_by_employee_id: {
        Args: { _employee_id: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_entry_edit_logs_read: {
        Args: { _code: string; _id?: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "user" | "sub_admin"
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
      app_role: ["admin", "user", "sub_admin"],
    },
  },
} as const
