import { useSelector } from "react-redux";
import lang from "../utils/languageConstants";
import { useRef } from "react";
// import OpenAI from "openai";
import client from "../utils/openai";
import { API_OPTIONS } from "../utils/constants";
import { useDispatch } from "react-redux";
import { addGptMovieResult } from "../utils/gptSlice";

const GptSearchBar = () => {
  const langKey = useSelector((store) => store.config.lang);
  const searchText = useRef(null);
  const dispatch = useDispatch();

  // Search Movie TMDB

  const searchMovieTMDB = async (movieName) => {
    const data = await fetch(
      "https://api.themoviedb.org/3/search/movie?query=" +
        movieName +
        "&include_adult=false&language=en-US&page=1",
      API_OPTIONS,
    );
    const json = await data.json();
    console.log(json);
    return json.results;
  };

  const handleGptSearchClick = async () => {
    console.log(searchText.current.value);

    const gptResults = await client.responses.create({
      model: "gpt-5.4-mini",
      instructions:
        "Act as a movie recommendation system. Suggest exactly 5 movies. Return only movie names, comma-separated.",
      input: searchText.current.value,
    });
    if (!gptResults) {
      // TODO: Handle the case when gptResults is null or undefined
    }
    console.log(gptResults.output_text);
    const gptMovies = gptResults?.output_text.split(",");
    // Superbad, The Grand Budapest Hotel, Bridesmaids, Groundhog Day, What We Do in the Shadows
    // For each movie I will search TMDB API
    const promiseArray = gptMovies.map((movie) => searchMovieTMDB(movie));

    const tbdbResults = await Promise.all(promiseArray);

    dispatch(
      addGptMovieResult({ movieNames: gptMovies, movieResults: tbdbResults }),
    );

    console.log(tbdbResults);
  };

  return (
    <div className="pt-[20%] flex justify-center">
      <form
        className="w-1/2 bg-black grid-cols-12"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          ref={searchText}
          type="text"
          className="p-4 m-4 col-span-9"
          placeholder={lang[langKey].gptSearchPlaceholder}
        ></input>
        <button
          className=" col-span-3  m-4 py-2 px-4 bg-red-600 text-white rounded-lg"
          onClick={handleGptSearchClick}
        >
          {lang[langKey].search}
        </button>
      </form>
    </div>
  );
};

export default GptSearchBar;

// {
//   "page": 1,
//   "results": [
//     {
//       "adult": false,
//       "backdrop_path": "/xHDynIimfsgj0ZOs0j5ma8v1vmM.jpg",
//       "genre_ids": [
//         35,
//         18
//       ],
//       "id": 120467,
//       "title": "The Grand Budapest Hotel",
//       "original_language": "en",
//       "original_title": "The Grand Budapest Hotel",
//       "overview": "The Grand Budapest Hotel tells of a legendary concierge at a famous European hotel between the wars and his friendship with a young employee who becomes his trusted protégé. The story involves the theft and recovery of a priceless Renaissance painting, the battle for an enormous family fortune and the slow and then sudden upheavals that transformed Europe during the first half of the 20th century.",
//       "popularity": 18.968,
//       "poster_path": "/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
//       "release_date": "2014-02-08",
//       "softcore": false,
//       "video": false,
//       "vote_average": 8.026,
//       "vote_count": 16836
//     }
//   ],
//   "total_pages": 1,
//   "total_results": 1
// }
