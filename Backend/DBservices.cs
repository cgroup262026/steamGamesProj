using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System.IO;

namespace HomeWork1
{
    public class DBservices
    {
        public DBservices() { }

        // --- חיבור לשרת ---
        public SqlConnection connect(String conString)
        {
            IConfigurationRoot configuration = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
                .Build();
            string cStr = configuration.GetConnectionString(conString);
            SqlConnection con = new SqlConnection(cStr);
            con.Open();
            return con;
        }

        private SqlCommand CreateCommandWithStoredProcedureGeneral(String spName, SqlConnection con, Dictionary<string, object> paramDic)
        {
            SqlCommand cmd = new SqlCommand();
            cmd.Connection = con;
            cmd.CommandText = spName;
            cmd.CommandTimeout = 10;
            cmd.CommandType = CommandType.StoredProcedure;

            if (paramDic != null)
            {
                foreach (KeyValuePair<string, object> param in paramDic)
                {
                    cmd.Parameters.AddWithValue(param.Key, param.Value);
                }
            }
            return cmd;
        }

        // ==========================================
        // פעולות משתמשים (Users)
        // ==========================================

        public int InsertUser(User user)
        {
            // מצפינים את הסיסמה לפני השמירה למסד הנתונים
            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(user.Password);

            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@Name", user.Name},
                {"@Email", user.Email},
                {"@Password", hashedPassword}, // <--- כאן נכנס ה-Hash
                {"@Active", user.Active}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spInsertUser_R", con, paramDic);
            int newId = Convert.ToInt32(cmd.ExecuteScalar());
            con.Close();
            return newId;
        }

        public User LoginUser(string email, string password)
        {
            User loggedInUser = null;
            SqlConnection con = connect("myProjDB");

            // שולפים את המשתמש לפי אימייל בלבד!
            string query = "SELECT * FROM UsersTable_R WHERE Email = @email";

            SqlCommand cmd = new SqlCommand(query, con);
            cmd.Parameters.AddWithValue("@email", email);

            SqlDataReader dr = cmd.ExecuteReader();
            if (dr.Read())
            {
                string storedHash = dr["Password"].ToString(); // ה-Hash השמור במסד

                // Bcrypt בודק אם הסיסמה הגלויה מהטופס תואמת ל-Hash השמור
                bool isValidPassword = BCrypt.Net.BCrypt.Verify(password, storedHash);

                if (isValidPassword)
                {
                    loggedInUser = new User
                    {
                        Id = Convert.ToInt32(dr["Id"]),
                        Name = dr["Name"].ToString(),
                        Email = dr["Email"].ToString(),
                        Password = password, // אנחנו שולחים ללקוח את הסיסמה הגלויה בשביל ה-Local Storage
                        Active = Convert.ToBoolean(dr["Active"])
                    };
                }
            }

            con.Close();
            return loggedInUser;
        }

        public int UpdateUser(User user)
        {
            // מצפינים את הסיסמה החדשה לפני העדכון
            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(user.Password);

            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@Id", user.Id},
                {"@Name", user.Name},
                {"@Email", user.Email},
                {"@Password", hashedPassword}, // <--- כאן נכנס ה-Hash
                {"@Active", user.Active}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spUpdateUser_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public List<User> ReadUsersFromDB()
        {
            List<User> users = new List<User>();
            SqlConnection con = connect("myProjDB");
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetAllUsers_R", con, null);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                User u = new User
                {
                    Id = Convert.ToInt32(dr["Id"]),
                    Name = dr["Name"].ToString(),
                    Email = dr["Email"].ToString(),
                    Password = dr["Password"].ToString(),
                    Active = Convert.ToBoolean(dr["Active"])
                };
                users.Add(u);
            }
            con.Close();
            return users;
        }

        public int DeleteUser(int id)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object> { { "@Id", id } };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spDeleteUser_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        // ==========================================
        // פעולות משחקים (Games)
        // ==========================================

        public int InsertGame(Game game)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@Name", game.Name}, {"@SteamUrl", game.Steam_url}, {"@Image", game.Image},
                {"@ReleaseDate", game.Release_date}, {"@ReviewSummary", game.Review_summary},
                {"@Price", game.Price}, {"@Windows", game.Windows}, {"@Linux", game.Linux}, {"@Mac", game.Mac}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spInsertGame_R", con, paramDic);
            int newId = Convert.ToInt32(cmd.ExecuteScalar());
            InsertTagsForGame(newId, game.Tags); // שימוש ב-ID שחזר מה-Scalar
            con.Close();
            return newId;
        }

        public int UpdateGame(Game game)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@Id", game.Id}, {"@Name", game.Name}, {"@SteamUrl", game.Steam_url}, {"@Image", game.Image},
                {"@ReleaseDate", game.Release_date}, {"@ReviewSummary", game.Review_summary},
                {"@Price", game.Price}, {"@Windows", game.Windows}, {"@Linux", game.Linux}, {"@Mac", game.Mac}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spUpdateGame_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public int DeleteGame(int id)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object> { { "@Id", id } };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spDeleteGame_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public List<Game> ReadGamesFromDB()
        {
            List<Game> games = new List<Game>();
            SqlConnection con = connect("myProjDB");
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spSelectAllGames_R", con, null);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                games.Add(ParseGameFromReader(dr));
            }
            con.Close();
            return games;
        }

        // ==========================================
        // תגיות וקשרים (Tags & Users_Games)
        // ==========================================

        public int InsertGameTag(int gameId, string tagName)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@GameId", gameId}, {"@TagName", tagName}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spInsertTag_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public int AddGameToUser(int userId, int gameId, List<string> tags)
        {
            SqlConnection con = connect("myProjDB");
            string tagsStr = tags != null ? string.Join(",", tags) : "";
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@UserId", userId},
                {"@GameId", gameId},
                {"@Tags", tagsStr}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spAddGameToUser_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public int RemoveGameFromUser(int userId, int gameId)
        {
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                {"@UserId", userId}, {"@GameId", gameId}
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spRemoveGameFromUser_R", con, paramDic);
            int res = cmd.ExecuteNonQuery();
            con.Close();
            return res;
        }

        public List<Game> GetUserGames(int userId)
        {
            List<Game> games = new List<Game>();
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object> { { "@UserId", userId } };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetUserGames_R", con, paramDic);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                games.Add(ParseGameFromReader(dr));
            }
            con.Close();
            return games;
        }

        public List<string> GetAllTags()
        {
            List<string> tags = new List<string>();
            SqlConnection con = connect("myProjDB");
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetAllTags_R", con, null);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                tags.Add(dr["TagName"].ToString());
            }
            con.Close();
            return tags;
        }

        public List<Game> GetGamesByTags(List<string> tags)
        {
            List<Game> games = new List<Game>();
            SqlConnection con = connect("myProjDB");
            string tagsString = string.Join(",", tags);
            Dictionary<string, object> paramDic = new Dictionary<string, object> { { "@Tags", tagsString } };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetGamesByTags_R", con, paramDic);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                games.Add(ParseGameFromReader(dr));
            }
            con.Close();
            return games;
        }

        public List<Game> GetRecommendations(int userId)
        {
            List<Game> games = new List<Game>();
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object> { { "@UserId", userId } };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetRecommendations_R", con, paramDic);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                games.Add(ParseGameFromReader(dr));
            }
            con.Close();
            return games;
        }

        // ==========================================
        // פונקציית עזר (Helper)
        // ==========================================

        private Game ParseGameFromReader(SqlDataReader dr)
        {
            Game g = new Game
            {
                Id = Convert.ToInt32(dr["Id"]),
                Name = dr["Name"].ToString(),
                Steam_url = dr["SteamUrl"].ToString(),
                Image = dr["Image"].ToString(),
                Release_date = dr["ReleaseDate"].ToString(),
                Review_summary = dr["ReviewSummary"].ToString(),
                Price = Convert.ToDouble(dr["Price"]),
                Windows = Convert.ToBoolean(dr["Windows"]),
                Linux = Convert.ToBoolean(dr["Linux"]),
                Mac = Convert.ToBoolean(dr["Mac"]),
                Tags = new List<string>() // אתחול של רשימה ריקה
            };

            // בדיקה בטוחה: אם יש עמודת Tags בשליפה - נמיר אותה למערך
            for (int i = 0; i < dr.FieldCount; i++)
            {
                if (dr.GetName(i).Equals("Tags", StringComparison.InvariantCultureIgnoreCase))
                {
                    if (dr["Tags"] != DBNull.Value)
                    {
                        string tagsStr = dr["Tags"].ToString();
                        g.Tags = new List<string>(tagsStr.Split(','));
                    }
                    break;
                }
            }

            return g;
        }

        public List<Game> GetUserGamesByName(int userId, string name)
        {
            List<Game> games = new List<Game>();
            SqlConnection con = connect("myProjDB");
            Dictionary<string, object> paramDic = new Dictionary<string, object>
            {
                { "@UserId", userId },
                { "@Name", name }
            };
            SqlCommand cmd = CreateCommandWithStoredProcedureGeneral("spGetUserGamesByName_R", con, paramDic);
            SqlDataReader dr = cmd.ExecuteReader();
            while (dr.Read())
            {
                games.Add(ParseGameFromReader(dr));
            }
            con.Close();
            return games;
        }

        public int InsertTagsForGame(int gameId, List<string> tags)
        {
            // אם אין תגיות למשחק, פשוט יוצאים
            if (tags == null || tags.Count == 0) return 0;

            int rowsAffected = 0;
            SqlConnection con = connect("myProjDB");

            foreach (string tag in tags)
            {
                try
                {
                    string query = @"
                IF NOT EXISTS (SELECT 1 FROM TagGameTable_R WHERE gameId = @gameId AND TagName = @tagName)
                BEGIN
                    INSERT INTO TagGameTable_R (gameId, TagName) VALUES (@gameId, @tagName)
                END";

                    SqlCommand cmd = new SqlCommand(query, con);
                    cmd.Parameters.AddWithValue("@gameId", gameId);
                    cmd.Parameters.AddWithValue("@tagName", tag.Trim());
                    rowsAffected += cmd.ExecuteNonQuery();
                }
                catch
                {
                    // אם יש שגיאה נקודתית, מתעלמים וממשיכים לתגית הבאה
                }
            }
            con.Close();
            return rowsAffected;
        }
    }
}