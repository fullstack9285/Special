using System.Threading.Tasks;

namespace Edunex.Services.AI
{
    public interface IAIService
    {
        Task<string> GenerateTestAsync(string topic, string difficulty, int questionCount, string language = "az");
        Task<(int Score, string Feedback)> CheckHomeworkAsync(string questionText, string studentSubmission, string language = "az");
    }
}
