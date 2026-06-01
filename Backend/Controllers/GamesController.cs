using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace HomeWork1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GamesController : ControllerBase
    {
        [HttpGet]
        public IEnumerable<Game> Get()
        {
            return Game.Read();
        }

        [HttpPost]
        public bool Post([FromBody] Game game)
        {
            return game.InsertToDB();
        }

        [HttpPost("PostAllGames")]
        public IActionResult PostAllGames([FromBody] List<Game> games)
        {
            if (games == null || games.Count == 0) return BadRequest("No games received.");
            int successCount = 0;
            foreach (Game game in games)
            {
                if (game.InsertToDB()) successCount++;
            }
            return Ok(new { Message = $"Inserted {successCount} out of {games.Count} games." });
        }

        [HttpPut("{id}")]
        public bool Put(int id, [FromBody] Game game)
        {
            return Game.UpdateGame(id, game);
        }

        [HttpDelete("{id}")]
        public bool Delete(int id)
        {
            return Game.Delete(id);
        }

        [HttpGet("GetAllTags")]
        public IActionResult GetAllTags()
        {
            return Ok(Game.GetAllTags());
        }

        [HttpGet("GetByTags")]
        public IActionResult GetByTags([FromQuery] string tags)
        {
            // מקבל תגיות מופרדות בפסיק דרך ה-URL
            if (string.IsNullOrEmpty(tags)) return BadRequest();
            List<string> tagList = new List<string>(tags.Split(','));
            return Ok(Game.GetByTags(tagList));
        }

        [HttpGet("GetRecommendations/{userId}")]
        public IActionResult GetRecommendations(int userId)
        {
            return Ok(Game.GetRecommendations(userId));
        }
    }
}