using System;
using System.Collections.Generic;

namespace HomeWork1
{
    public class Game
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Steam_url { get; set; }
        public string Image { get; set; }
        public string Release_date { get; set; }
        public string Review_summary { get; set; }
        public double Price { get; set; }
        public List<string> Tags { get; set; }
        public bool Windows { get; set; }
        public bool Linux { get; set; }
        public bool Mac { get; set; }

        public Game() { }

        public bool InsertToDB()
        {
            DBservices dbs = new DBservices();
            int newId = dbs.InsertGame(this);

            if (newId > 0)
            {
                this.Id = newId;
                if (this.Tags != null)
                {
                    foreach (string tag in this.Tags)
                    {
                        dbs.InsertGameTag(newId, tag);
                    }
                }
                return true;
            }
            return false;
        }

        public static List<Game> Read()
        {
            DBservices dbs = new DBservices();
            return dbs.ReadGamesFromDB();
        }

        public static bool UpdateGame(int id, Game game)
        {
            game.Id = id;
            DBservices dbs = new DBservices();
            return dbs.UpdateGame(game) > 0;
        }

        public static bool Delete(int id)
        {
            DBservices dbs = new DBservices();
            return dbs.DeleteGame(id) > 0;
        }

        public static List<Game> GetUserGames(int userId)
        {
            DBservices dbs = new DBservices();
            return dbs.GetUserGames(userId);
        }

        public static List<string> GetAllTags()
        {
            DBservices dbs = new DBservices();
            return dbs.GetAllTags();
        }

        public static List<Game> GetByTags(List<string> tags)
        {
            DBservices dbs = new DBservices();
            return dbs.GetGamesByTags(tags);
        }

        public static List<Game> GetRecommendations(int userId)
        {
            DBservices dbs = new DBservices();
            return dbs.GetRecommendations(userId);
        }
        public static List<Game> GetUserGamesByName(int userId, string name)
        {
            DBservices dbs = new DBservices();
            return dbs.GetUserGamesByName(userId, name);
        }
    }
}