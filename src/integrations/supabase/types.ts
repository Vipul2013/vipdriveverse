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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      car_engine_options: {
        Row: {
          brand: string | null
          car_id: string
          car_name: string
          created_at: string
          cylinders: string | null
          drivetrain: string | null
          engine: string | null
          engine_capacity: string | null
          fitted_type: string
          fuel_type: string
          id: string
          market: string
          mileage_or_range: string | null
          model_year: string | null
          notes: string | null
          power: string | null
          price: string | null
          torque: string | null
          transmission: string | null
          variant_name: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          car_id: string
          car_name: string
          created_at?: string
          cylinders?: string | null
          drivetrain?: string | null
          engine?: string | null
          engine_capacity?: string | null
          fitted_type?: string
          fuel_type: string
          id?: string
          market?: string
          mileage_or_range?: string | null
          model_year?: string | null
          notes?: string | null
          power?: string | null
          price?: string | null
          torque?: string | null
          transmission?: string | null
          variant_name: string
        }
        Update: {
          brand?: string | null
          car_id?: string
          car_name?: string
          created_at?: string
          cylinders?: string | null
          drivetrain?: string | null
          engine?: string | null
          engine_capacity?: string | null
          fitted_type?: string
          fuel_type?: string
          id?: string
          market?: string
          mileage_or_range?: string | null
          model_year?: string | null
          notes?: string | null
          power?: string | null
          price?: string | null
          torque?: string | null
          transmission?: string | null
          variant_name?: string
        }
        Relationships: []
      }
      dream_garage_cars: {
        Row: {
          added_at: string
          body_type: string | null
          brand: string | null
          car_name: string
          car_query: string
          fuel_type: string | null
          id: string
          image_url: string | null
          model_year: string | null
          summary: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          body_type?: string | null
          brand?: string | null
          car_name: string
          car_query: string
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          model_year?: string | null
          summary?: string | null
          user_id: string
        }
        Update: {
          added_at?: string
          body_type?: string | null
          brand?: string | null
          car_name?: string
          car_query?: string
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          model_year?: string | null
          summary?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dream_garage_cars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dream_users"
            referencedColumns: ["id"]
          },
        ]
      }
      dream_users: {
        Row: {
          created_at: string
          id: string
          pin_hash: string
          pin_salt: string
          username: string
          username_lower: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pin_hash: string
          pin_salt: string
          username: string
          username_lower: string
        }
        Update: {
          created_at?: string
          id?: string
          pin_hash?: string
          pin_salt?: string
          username?: string
          username_lower?: string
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
