using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace HomeWork1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        [HttpPost("Register")]
        public IActionResult Register([FromBody] User user)
        {
            bool success = user.Insert();
            if (success) return Ok(true);
            return BadRequest("Registration failed.");
        }

        [HttpPost("Login")]
        public IActionResult Login([FromBody] User loginInfo)
        {
            User user = HomeWork1.User.Login(loginInfo);
            if (user == null) return NotFound("User not found or incorrect credentials");
            return Ok(user);
        }

        [HttpPut("{id}")]
        public IActionResult Put(int id, [FromBody] User user)
        {
            user.Id = id;
            bool success = user.Update();
            if (success) return Ok(true);
            return BadRequest("Update failed.");
        }

        [HttpPost("AddGame")]
        public IActionResult AddGame([FromBody] UserGameDto dto)
        {
            try
            {
                // כאן הוספנו את ה- dto.Tags
                bool success = HomeWork1.User.AddGameToUser(dto.UserId, dto.GameId, dto.Tags);
                if (success) return Ok(true);
                return BadRequest("Failed to add game to user.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("{userId}/Games")]
        public IActionResult GetUserGames(int userId)
        {
            return Ok(Game.GetUserGames(userId));
        }

        [HttpDelete("{userId}/Games/{gameId}")]
        public IActionResult RemoveUserGame(int userId, int gameId)
        {
            try
            {
                bool success = HomeWork1.User.RemoveGameFromUser(userId, gameId);
                if (success) return Ok(true);
                return BadRequest("Failed to remove game.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("{userId}/Games/getByName")]
        public IActionResult GetUserGamesByName(int userId, [FromQuery] string name)
        {
            try
            {
                if (string.IsNullOrEmpty(name)) return BadRequest("Search string cannot be empty.");
                return Ok(Game.GetUserGamesByName(userId, name));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet("{userId}/RecommendedGames")]
        public IActionResult GetRecommendedGames(int userId)
        {
            try
            {
                return Ok(Game.GetRecommendations(userId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }

    // DTO קטן כדי לקבל את הבקשה של הוספת משחק
    public class UserGameDto
    {
        public int UserId { get; set; }
        public int GameId { get; set; }

        public List<string> Tags { get; set; }
    }
}