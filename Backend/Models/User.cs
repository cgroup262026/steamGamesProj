using System;
using System.Collections.Generic;

namespace HomeWork1
{
    public class User
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public bool Active { get; set; }

        public User() { }

        public bool Insert()
        {
            DBservices dbs = new DBservices();
            int newId = dbs.InsertUser(this);
            if (newId > 0)
            {
                this.Id = newId;
                return true;
            }
            return false;
        }

        public static User Login(User loginInfo)
        {
            DBservices dbs = new DBservices();
            return dbs.LoginUser(loginInfo.Email, loginInfo.Password);
        }

        public bool Update()
        {
            DBservices dbs = new DBservices();
            return dbs.UpdateUser(this) > 0;
        }

        public static bool AddGameToUser(int userId, int gameId, List<string> tags)
        {
            DBservices dbs = new DBservices();
            return dbs.AddGameToUser(userId, gameId, tags) > 0;
        }

        public static bool RemoveGameFromUser(int userId, int gameId)
        {
            DBservices dbs = new DBservices();
            return dbs.RemoveGameFromUser(userId, gameId) > 0;
        }
    }
}