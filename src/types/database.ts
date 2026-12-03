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
      game_lines: {
        Row: {
          away_price: number | null
          book_updated_at: string
          bookmaker: string
          captured_at: string
          game_id: string
          home_price: number | null
          id: number
          line: number
          market: string
          over_price: number | null
          under_price: number | null
        }
        Insert: {
          away_price?: number | null
          book_updated_at: string
          bookmaker: string
          captured_at?: string
          game_id: string
          home_price?: number | null
          id?: never
          line: number
          market: string
          over_price?: number | null
          under_price?: number | null
        }
        Update: {
          away_price?: number | null
          book_updated_at?: string
          bookmaker?: string
          captured_at?: string
          game_id?: string
          home_price?: number | null
          id?: never
          line?: number
          market?: string
          over_price?: number | null
          under_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "game_lines_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          away_score: number | null
          away_team: string
          created_at: string
          external_id: string
          home_score: number | null
          home_team: string
          id: string
          in_pool: boolean
          kickoff_time: string
          last_synced_at: string | null
          manual_resolved: boolean
          odds_api_event_id: string | null
          resolution_mode: string
          sport: string
          status: string
          week_id: number
          winner: string | null
        }
        Insert: {
          away_score?: number | null
          away_team: string
          created_at?: string
          external_id: string
          home_score?: number | null
          home_team: string
          id?: string
          in_pool?: boolean
          kickoff_time: string
          last_synced_at?: string | null
          manual_resolved?: boolean
          odds_api_event_id?: string | null
          resolution_mode?: string
          sport: string
          status?: string
          week_id: number
          winner?: string | null
        }
        Update: {
          away_score?: number | null
          away_team?: string
          created_at?: string
          external_id?: string
          home_score?: number | null
          home_team?: string
          id?: string
          in_pool?: boolean
          kickoff_time?: string
          last_synced_at?: string | null
          manual_resolved?: boolean
          odds_api_event_id?: string | null
          resolution_mode?: string
          sport?: string
          status?: string
          week_id?: number
          winner?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "games_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      historical_picks: {
        Row: {
          bet_text: string
          created_at: string
          display_name: string
          id: string
          is_lotw: boolean
          member_id: string | null
          result: string | null
          season_year: number
          week_number: number
        }
        Insert: {
          bet_text: string
          created_at?: string
          display_name: string
          id?: string
          is_lotw?: boolean
          member_id?: string | null
          result?: string | null
          season_year: number
          week_number: number
        }
        Update: {
          bet_text?: string
          created_at?: string
          display_name?: string
          id?: string
          is_lotw?: boolean
          member_id?: string | null
          result?: string | null
          season_year?: number
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "historical_picks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          token?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invites_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      odds_poll_runs: {
        Row: {
          credits_last: number | null
          credits_remaining: number | null
          credits_used: number | null
          error: string | null
          events_returned: number
          id: number
          matched: number
          ran_at: string
          rows_inserted: number
          sport: string
          unmatched: Json
        }
        Insert: {
          credits_last?: number | null
          credits_remaining?: number | null
          credits_used?: number | null
          error?: string | null
          events_returned?: number
          id?: never
          matched?: number
          ran_at?: string
          rows_inserted?: number
          sport: string
          unmatched?: Json
        }
        Update: {
          credits_last?: number | null
          credits_remaining?: number | null
          credits_used?: number | null
          error?: string | null
          events_returned?: number
          id?: never
          matched?: number
          ran_at?: string
          rows_inserted?: number
          sport?: string
          unmatched?: Json
        }
        Relationships: []
      }
      pick_audit_log: {
        Row: {
          changed_at: string
          changed_by: string
          id: string
          new_bet_type: string
          new_line: number
          new_odds: number | null
          new_selection: string
          pick_id: string
          previous_bet_type: string
          previous_line: number
          previous_odds: number | null
          previous_selection: string
        }
        Insert: {
          changed_at?: string
          changed_by: string
          id?: string
          new_bet_type: string
          new_line: number
          new_odds?: number | null
          new_selection: string
          pick_id: string
          previous_bet_type: string
          previous_line: number
          previous_odds?: number | null
          previous_selection: string
        }
        Update: {
          changed_at?: string
          changed_by?: string
          id?: string
          new_bet_type?: string
          new_line?: number
          new_odds?: number | null
          new_selection?: string
          pick_id?: string
          previous_bet_type?: string
          previous_line?: number
          previous_odds?: number | null
          previous_selection?: string
        }
        Relationships: [
          {
            foreignKeyName: "pick_audit_log_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pick_audit_log_pick_id_fkey"
            columns: ["pick_id"]
            isOneToOne: false
            referencedRelation: "picks"
            referencedColumns: ["id"]
          },
        ]
      }
      pick_line_flags: {
        Row: {
          bet_type: string
          books_seen: string[]
          deviation: number
          first_flagged_at: string
          game_id: string
          last_checked_at: string
          market_best_line: number
          market_rows: number
          market_worst_line: number
          member_id: string
          notified_at: string | null
          pick_id: string
          pick_line: number
          pick_odds: number | null
          placed_at: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selection: string
          status: string
          tolerance: number
          verdict: string
          week_id: number
        }
        Insert: {
          bet_type: string
          books_seen: string[]
          deviation: number
          first_flagged_at?: string
          game_id: string
          last_checked_at?: string
          market_best_line: number
          market_rows: number
          market_worst_line: number
          member_id: string
          notified_at?: string | null
          pick_id: string
          pick_line: number
          pick_odds?: number | null
          placed_at: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selection: string
          status?: string
          tolerance: number
          verdict: string
          week_id: number
        }
        Update: {
          bet_type?: string
          books_seen?: string[]
          deviation?: number
          first_flagged_at?: string
          game_id?: string
          last_checked_at?: string
          market_best_line?: number
          market_rows?: number
          market_worst_line?: number
          member_id?: string
          notified_at?: string | null
          pick_id?: string
          pick_line?: number
          pick_odds?: number | null
          placed_at?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selection?: string
          status?: string
          tolerance?: number
          verdict?: string
          week_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "pick_line_flags_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pick_line_flags_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pick_line_flags_pick_id_fkey"
            columns: ["pick_id"]
            isOneToOne: true
            referencedRelation: "picks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pick_line_flags_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pick_line_flags_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          last_error: string | null
          last_sent_at: string | null
          member_id: string
          p256dh: string
          user_agent: string | null
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          last_error?: string | null
          last_sent_at?: string | null
          member_id: string
          p256dh: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          last_error?: string | null
          last_sent_at?: string | null
          member_id?: string
          p256dh?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      picks: {
        Row: {
          bet_type: string
          created_at: string
          game_id: string
          id: string
          is_lotw: boolean
          is_loty: boolean
          line: number
          member_id: string
          odds: number | null
          overridden_at: string | null
          overridden_by: string | null
          points: number | null
          selection: string
          updated_at: string
          week_id: number
        }
        Insert: {
          bet_type: string
          created_at?: string
          game_id: string
          id?: string
          is_lotw?: boolean
          is_loty?: boolean
          line: number
          member_id: string
          odds?: number | null
          overridden_at?: string | null
          overridden_by?: string | null
          points?: number | null
          selection: string
          updated_at?: string
          week_id: number
        }
        Update: {
          bet_type?: string
          created_at?: string
          game_id?: string
          id?: string
          is_lotw?: boolean
          is_loty?: boolean
          line?: number
          member_id?: string
          odds?: number | null
          overridden_at?: string | null
          overridden_by?: string | null
          points?: number | null
          selection?: string
          updated_at?: string
          week_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "picks_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "picks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "picks_overridden_by_fkey"
            columns: ["overridden_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "picks_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          role: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id: string
          is_active?: boolean
          role?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          role?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          id: number
          is_active: boolean
          name: string
          wrapped_enabled: boolean
          year: number
        }
        Insert: {
          created_at?: string
          id?: number
          is_active?: boolean
          name: string
          wrapped_enabled?: boolean
          year: number
        }
        Update: {
          created_at?: string
          id?: number
          is_active?: boolean
          name?: string
          wrapped_enabled?: boolean
          year?: number
        }
        Relationships: []
      }
      teams: {
        Row: {
          abbreviation: string | null
          conference: string | null
          created_at: string
          division: string | null
          external_id: string | null
          id: number
          name: string
          sport: string
        }
        Insert: {
          abbreviation?: string | null
          conference?: string | null
          created_at?: string
          division?: string | null
          external_id?: string | null
          id?: number
          name: string
          sport: string
        }
        Update: {
          abbreviation?: string | null
          conference?: string | null
          created_at?: string
          division?: string | null
          external_id?: string | null
          id?: number
          name?: string
          sport?: string
        }
        Relationships: []
      }
      weekly_scores: {
        Row: {
          forfeit_penalty: number
          id: string
          lotw_penalty: number
          member_id: string
          pick_points: number
          total: number | null
          week_id: number
        }
        Insert: {
          forfeit_penalty?: number
          id?: string
          lotw_penalty?: number
          member_id: string
          pick_points?: number
          total?: number | null
          week_id: number
        }
        Update: {
          forfeit_penalty?: number
          id?: string
          lotw_penalty?: number
          member_id?: string
          pick_points?: number
          total?: number | null
          week_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "weekly_scores_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_scores_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weeks: {
        Row: {
          auto_close_at: string | null
          close_mode: string
          closes_at: string
          id: number
          opens_at: string
          required_cfb_picks: number | null
          required_nfl_picks: number | null
          required_picks: number
          season_id: number
          status: string
          week_number: number
        }
        Insert: {
          auto_close_at?: string | null
          close_mode?: string
          closes_at: string
          id?: number
          opens_at: string
          required_cfb_picks?: number | null
          required_nfl_picks?: number | null
          required_picks: number
          season_id: number
          status?: string
          week_number: number
        }
        Update: {
          auto_close_at?: string | null
          close_mode?: string
          closes_at?: string
          id?: number
          opens_at?: string
          required_cfb_picks?: number | null
          required_nfl_picks?: number | null
          required_picks?: number
          season_id?: number
          status?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "weeks_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      wrapped_views: {
        Row: {
          member_id: string
          season_id: number
          seen_at: string
        }
        Insert: {
          member_id: string
          season_id: number
          seen_at?: string
        }
        Update: {
          member_id?: string
          season_id?: number
          seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wrapped_views_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wrapped_views_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      game_lines_latest: {
        Row: {
          away_price: number | null
          book_updated_at: string | null
          bookmaker: string | null
          captured_at: string | null
          game_id: string | null
          home_price: number | null
          id: number | null
          line: number | null
          market: string | null
          over_price: number | null
          under_price: number | null
        }
        Relationships: [
          {
            foreignKeyName: "game_lines_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      pick_line_flags_detail: {
        Row: {
          bet_type: string | null
          books_seen: string[] | null
          deviation: number | null
          first_flagged_at: string | null
          is_lotw: boolean | null
          is_loty: boolean | null
          kickoff_time: string | null
          last_checked_at: string | null
          market_best_line: number | null
          market_rows: number | null
          market_worst_line: number | null
          matchup: string | null
          member: string | null
          notified_at: string | null
          overridden_at: string | null
          overridden_by: string | null
          pick_id: string | null
          pick_line: number | null
          pick_odds: number | null
          placed_at: string | null
          points: number | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selection: string | null
          sport: string | null
          status: string | null
          tolerance: number | null
          verdict: string | null
          week_number: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pick_line_flags_pick_id_fkey"
            columns: ["pick_id"]
            isOneToOne: true
            referencedRelation: "picks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      advance_season: { Args: Record<PropertyKey, never>; Returns: Json }
      assess_pick_line: {
        Args: { p_pick_id: string; p_tolerance?: number }
        Returns: {
          books_seen: string[]
          deviation: number
          market_best_line: number
          market_last_seen: string
          market_rows: number
          market_worst_line: number
          pick_line: number
          verdict: string
        }[]
      }
      close_week: { Args: { p_week_id: number }; Returns: undefined }
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      flag_pick_line: {
        Args: { p_pick_id: string; p_tolerance?: number }
        Returns: string
      }
      grade_pick: {
        Args: {
          p_away_score: number
          p_bet_type: string
          p_home_score: number
          p_line: number
          p_selection: string
        }
        Returns: string
      }
      line_provider_books: { Args: Record<PropertyKey, never>; Returns: string[] }
      recheck_pick_line_flags: {
        Args: { p_tolerance?: number; p_week_id?: number }
        Returns: {
          flags_open: number
          picks_checked: number
        }[]
      }
      request_line_flag_push: { Args: { p_pick_ids: string[] }; Returns: number }
      request_odds_sync: { Args: { p_sports: string[] }; Returns: number }
      request_results_sync: { Args: Record<PropertyKey, never>; Returns: number }
      resolve_game: {
        Args: { p_away_score: number; p_game_id: string; p_home_score: number }
        Returns: undefined
      }
      review_pick_line_flag: {
        Args: { p_note?: string; p_pick_id: string; p_status: string }
        Returns: undefined
      }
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
